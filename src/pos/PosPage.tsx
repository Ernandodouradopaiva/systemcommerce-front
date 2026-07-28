import { Alert, Box, Button, CircularProgress, LinearProgress, Stack } from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PosActionBar } from '@/pos/components/PosActionBar';
import { PosBarcodeInput, type PosBarcodeFeedback, type PosBarcodeInputHandle } from '@/pos/components/PosBarcodeInput';
import { PosCancelPaidDialog } from '@/pos/components/PosCancelPaidDialog';
import { PosCashMovementDialog } from '@/pos/components/PosCashMovementDialog';
import { PosCashMovementsHistoryDialog } from '@/pos/components/PosCashMovementsHistoryDialog';
import { PosCustomerDialog } from '@/pos/components/PosCustomerDialog';
import { PosHeader } from '@/pos/components/PosHeader';
import { PosSellerDialog } from '@/pos/components/PosSellerDialog';
import { PosItemList } from '@/pos/components/PosItemList';
import { PosProductSearchDialog } from '@/pos/components/PosProductSearchDialog';
import { PosPromptDialog } from '@/pos/components/PosPromptDialog';
import { PosReceiveDialog } from '@/pos/components/PosReceiveDialog';
import { PosResumeDialog } from '@/pos/components/PosResumeDialog';
import { PosSettingsDialog } from '@/pos/components/PosSettingsDialog';
import { PosSummary } from '@/pos/components/PosSummary';
import { cashSessionsApi } from '@/pos/cashSessionsApi';
import { PosLayout } from '@/pos/PosLayout';
import { posCheckoutApi } from '@/pos/posCheckoutApi';
import {
  loadPosOperatorPrefs,
  savePosOperatorPrefs,
  type PosOperatorPrefs,
} from '@/pos/posOperatorPrefs';
import { playPosSound } from '@/pos/posSounds';
import { useCurrentStoreOptional } from '@/storeContext/StoreContext';
import { posSalesApi } from '@/pos/posSalesApi';
import { posTerminalStorage } from '@/pos/posTerminalStorage';
import type { CashSession, PosDialogKind, PosSale } from '@/pos/types';
import { usePosScannerCapture } from '@/pos/usePosScannerCapture';
import { usePosShortcuts } from '@/pos/usePosShortcuts';
import { useClock, useFullscreen } from '@/pos/usePosUi';
import { usePosResilience } from '@/pos/usePosResilience';
import { createIdempotencyKey } from '@/pos/posIdempotency';
import type { Customer } from '@/customers/types';
import type { Product } from '@/products/types';
import { ApiClientError } from '@/utils/errors';
import { CanAccess } from '@/auth/CanAccess';
import { salesApi } from '@/sales/salesApi';
import type { Seller } from '@/sales/types';
import { PERMISSIONS } from '@/types/permissions';

export function PosPage() {
  const { user } = useAuth();
  const storeCtx = useCurrentStoreOptional();
  const { showError, showMessage } = useGlobalError();
  const now = useClock();
  const { active: fullscreen, toggle: toggleFullscreen } = useFullscreen();

  const [prefs, setPrefs] = useState<PosOperatorPrefs>(() => loadPosOperatorPrefs());
  const [session, setSession] = useState<CashSession | null>(null);
  const [terminalId, setTerminalId] = useState<string | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [needsOpen, setNeedsOpen] = useState(false);
  const [sale, setSale] = useState<PosSale | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [barcode, setBarcode] = useState('');
  const [barcodeFeedback, setBarcodeFeedback] = useState<PosBarcodeFeedback>(null);
  const [barcodeFocused, setBarcodeFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bootstrappingSale, setBootstrappingSale] = useState(false);
  const [dialog, setDialog] = useState<PosDialogKind>('none');
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [sellerProfileId, setSellerProfileId] = useState<string | null>(null);
  const [authorizedSellers, setAuthorizedSellers] = useState<Seller[]>([]);
  const [sellersLoading, setSellersLoading] = useState(false);

  const barcodeRef = useRef<PosBarcodeInputHandle>(null);
  const busyLock = useRef(false);

  const focusBarcode = useCallback(() => {
    window.setTimeout(() => barcodeRef.current?.focus(), 50);
  }, []);

  const applySale = useCallback(
    (next: PosSale | null) => {
      setSale(next);
      if (next?.items?.length) {
        const last = next.items[next.items.length - 1];
        setSelectedItemId((prev) =>
          prev && next.items.some((i) => i.id === prev) ? prev : last.id,
        );
      } else {
        setSelectedItemId(null);
      }
      focusBarcode();
    },
    [focusBarcode],
  );

  const resilience = usePosResilience({
    terminalId,
    sale,
    onReconciledSale: applySale,
    onMessage: showMessage,
  });
  const online = resilience.online;

  const withBusy = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
      if (busyLock.current) {
        showMessage('Aguarde a operação anterior', 'info');
        return undefined;
      }
      busyLock.current = true;
      setBusy(true);
      try {
        return await fn();
      } catch (error) {
        if (!resilience.noteNetworkFailure(error)) {
          showError(error);
        }
        return undefined;
      } finally {
        busyLock.current = false;
        setBusy(false);
        focusBarcode();
      }
    },
    [focusBarcode, resilience, showError, showMessage],
  );

  const ensureSale = useCallback(
    async (cashSession: CashSession, termId: string, preferredSellerId?: string | null): Promise<PosSale | null> => {
      try {
        const current = await posSalesApi.getCurrent(termId);
        return current.data.data;
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 404) {
          const started = await posSalesApi.start(cashSession.id, preferredSellerId ?? null);
          return started.data.data;
        }
        throw error;
      }
    },
    [],
  );

  const onSessionReady = useCallback(
    (cashSession: CashSession, termId: string) => {
      setSession(cashSession);
      setTerminalId(termId);
      setNeedsOpen(false);
      setBootstrappingSale(true);
      void (async () => {
        try {
          const currentSale = await ensureSale(cashSession, termId, sellerProfileId);
          applySale(currentSale);
          if (currentSale?.sellerProfileId) {
            setSellerProfileId(currentSale.sellerProfileId);
          }
        } catch (error) {
          showError(error);
        } finally {
          setBootstrappingSale(false);
          focusBarcode();
        }
      })();
    },
    [applySale, ensureSale, focusBarcode, sellerProfileId, showError],
  );

  useEffect(() => {
    if (!session?.storeId) {
      return;
    }
    let cancelled = false;
    setSellersLoading(true);
    void (async () => {
      try {
        const response = await salesApi.listAuthorizedSellers(session.storeId);
        if (!cancelled) {
          setAuthorizedSellers(response.data.data ?? []);
        }
      } catch {
        if (!cancelled) {
          setAuthorizedSellers([]);
        }
      } finally {
        if (!cancelled) {
          setSellersLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.storeId]);

  useEffect(() => {
    if (sale?.sellerProfileId) {
      setSellerProfileId(sale.sellerProfileId);
    }
  }, [sale?.sellerProfileId]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setSessionLoading(true);
      const storedTerminal = posTerminalStorage.getTerminalId();
      if (!storedTerminal) {
        if (!cancelled) {
          setNeedsOpen(true);
          setSessionLoading(false);
        }
        return;
      }
      try {
        const current = await cashSessionsApi.getCurrent(storedTerminal);
        if (cancelled) return;
        const cashSession = current.data.data;
        if (cashSession && (cashSession.status === 'OPEN' || cashSession.status === 'CLOSING')) {
          onSessionReady(cashSession, storedTerminal);
        } else {
          setNeedsOpen(true);
        }
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 404) {
          if (!cancelled) setNeedsOpen(true);
        } else if (!cancelled) {
          showError(error);
          setNeedsOpen(true);
        }
      } finally {
        if (!cancelled) setSessionLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onSessionReady, showError]);

  const refreshSale = useCallback(async () => {
    if (!sale) return;
    const response = await posSalesApi.getById(sale.id);
    applySale(response.data.data);
  }, [applySale, sale]);

  const submitBarcode = useCallback(
    (code: string) => {
      if (!sale) return;
      void withBusy(async () => {
        try {
          const response = await posSalesApi.addByBarcode(sale.id, {
            barcode: code,
            quantity: 1,
            expectedVersion: sale.version,
          });
          applySale(response.data.data);
          setBarcode('');
          setBarcodeFeedback('success');
          playPosSound('success', prefs.soundEnabled, prefs.soundVolume);
          return;
        } catch (barcodeError) {
          if (!(barcodeError instanceof ApiClientError) || barcodeError.status !== 404) {
            setBarcodeFeedback('error');
            playPosSound('error', prefs.soundEnabled, prefs.soundVolume);
            throw barcodeError;
          }
        }
        try {
          const response = await posSalesApi.addBySku(sale.id, {
            sku: code,
            quantity: 1,
            expectedVersion: sale.version,
          });
          applySale(response.data.data);
          setBarcode('');
          setBarcodeFeedback('success');
          playPosSound('success', prefs.soundEnabled, prefs.soundVolume);
        } catch (skuError) {
          setBarcodeFeedback('error');
          playPosSound('error', prefs.soundEnabled, prefs.soundVolume);
          setBarcode('');
          throw skuError;
        }
      });
    },
    [applySale, prefs.soundEnabled, prefs.soundVolume, sale, withBusy],
  );

  const addProduct = useCallback(
    (product: Product) => {
      if (!sale) return;
      setDialog('none');
      void withBusy(async () => {
        const response = await posSalesApi.addByProduct(sale.id, {
          productId: product.id,
          quantity: 1,
          expectedVersion: sale.version,
        });
        applySale(response.data.data);
      });
    },
    [applySale, sale, withBusy],
  );

  const setCustomer = useCallback(
    (customer: Customer) => {
      if (!sale) return;
      setDialog('none');
      void withBusy(async () => {
        const response = await posSalesApi.setCustomer(sale.id, {
          customerId: customer.id,
          expectedVersion: sale.version,
        });
        applySale(response.data.data);
        showMessage('Cliente identificado', 'success');
      });
    },
    [applySale, sale, showMessage, withBusy],
  );

  const clearCustomer = useCallback(() => {
    if (!sale) return;
    setDialog('none');
    void withBusy(async () => {
      const response = await posSalesApi.clearCustomer(sale.id, sale.version);
      applySale(response.data.data);
    });
  }, [applySale, sale, withBusy]);

  const changeQuantity = useCallback(
    (raw: string) => {
      if (!sale || !selectedItemId) return;
      const quantity = Number(String(raw).replace(',', '.'));
      if (Number.isNaN(quantity) || quantity <= 0) {
        showMessage('Quantidade inválida', 'warning');
        return;
      }
      setDialog('none');
      void withBusy(async () => {
        const response = await posSalesApi.updateQuantity(sale.id, selectedItemId, {
          quantity,
          expectedVersion: sale.version,
        });
        applySale(response.data.data);
      });
    },
    [applySale, sale, selectedItemId, showMessage, withBusy],
  );

  const applyDiscount = useCallback(
    (raw: string) => {
      if (!sale) return;
      const discountAmount = Number(String(raw).replace(',', '.'));
      if (Number.isNaN(discountAmount) || discountAmount < 0) {
        showMessage('Desconto inválido', 'warning');
        return;
      }
      setDialog('none');
      void withBusy(async () => {
        if (selectedItemId) {
          const response = await posSalesApi.applyItemDiscount(sale.id, selectedItemId, {
            discountAmount,
            expectedVersion: sale.version,
          });
          applySale(response.data.data);
        } else {
          const response = await posSalesApi.applyHeaderDiscount(sale.id, {
            discountAmount,
            expectedVersion: sale.version,
          });
          applySale(response.data.data);
        }
      });
    },
    [applySale, sale, selectedItemId, showMessage, withBusy],
  );

  const applySurcharge = useCallback(
    (raw: string) => {
      if (!sale) return;
      const surchargeAmount = Number(String(raw).replace(',', '.'));
      if (Number.isNaN(surchargeAmount) || surchargeAmount < 0) {
        showMessage('Acréscimo inválido', 'warning');
        return;
      }
      setDialog('none');
      void withBusy(async () => {
        const response = await posSalesApi.applySurcharge(sale.id, {
          surchargeAmount,
          expectedVersion: sale.version,
        });
        applySale(response.data.data);
      });
    },
    [applySale, sale, showMessage, withBusy],
  );

  const removeSelected = useCallback(() => {
    if (!sale || !selectedItemId) return;
    setConfirmRemove(false);
    void withBusy(async () => {
      const response = await posSalesApi.removeItem(sale.id, selectedItemId, sale.version);
      applySale(response.data.data);
      showMessage('Item removido', 'success');
    });
  }, [applySale, sale, selectedItemId, showMessage, withBusy]);

  const suspendSale = useCallback(
    (reason: string) => {
      if (!sale) return;
      setDialog('none');
      void withBusy(async () => {
        await posSalesApi.suspend(sale.id, { reason, expectedVersion: sale.version });
        showMessage('Venda suspensa', 'success');
        if (session && terminalId) {
          const next = await posSalesApi.start(session.id, sellerProfileId);
          applySale(next.data.data);
        } else {
          applySale(null);
        }
      });
    },
    [applySale, sale, sellerProfileId, session, showMessage, terminalId, withBusy],
  );

  const resumeSale = useCallback(
    (saleId: string) => {
      if (!session) return;
      setDialog('none');
      void withBusy(async () => {
        const response = await posSalesApi.getById(saleId);
        applySale(response.data.data);
        showMessage('Venda recuperada', 'success');
      });
    },
    [applySale, session, showMessage, withBusy],
  );

  const discardSale = useCallback(
    (reason: string) => {
      if (!sale) return;
      setDialog('none');
      void withBusy(async () => {
        await posSalesApi.discard(sale.id, { reason, expectedVersion: sale.version });
        showMessage('Venda cancelada', 'success');
        if (session && terminalId) {
          const next = await posSalesApi.start(session.id, sellerProfileId);
          applySale(next.data.data);
        } else {
          applySale(null);
        }
      });
    },
    [applySale, sale, sellerProfileId, session, showMessage, terminalId, withBusy],
  );

  const selectSeller = useCallback(
    (seller: Seller) => {
      setDialog('none');
      if (!sale) {
        setSellerProfileId(seller.id);
        showMessage(`Vendedor ${seller.employeeName} será usado na próxima venda`, 'info');
        return;
      }
      void withBusy(async () => {
        const response = await salesApi.selectSeller(sale.id, {
          sellerProfileId: seller.id,
          reason: null,
        });
        setSellerProfileId(seller.id);
        applySale(response.data.data as PosSale);
        showMessage(`Vendedor: ${seller.employeeName}`, 'success');
      });
    },
    [applySale, sale, showMessage, withBusy],
  );

  const finalizeSale = useCallback(() => {
    if (!sale) return;
    if (!resilience.assertOnlineForCritical('finalizar a venda')) return;
    void withBusy(async () => {
      const status = await posCheckoutApi.finalizeStatus(sale.id);
      if (!status.data.data.readyToFinalize) {
        showMessage(status.data.data.message || 'Venda ainda não está pronta para finalizar', 'warning');
        setDialog('receive');
        return;
      }
      const key = createIdempotencyKey('finalize');
      resilience.trackPending({
        idempotencyKey: key,
        type: 'FINALIZE',
        createdAt: new Date().toISOString(),
        status: 'PENDING',
      });
      try {
        const result = await posCheckoutApi.finalize(sale.id, key);
        resilience.confirmPending(key);
        showMessage('Venda finalizada (confirmada pela API)', 'success');
        if (session) {
          const next = await posSalesApi.start(session.id, sellerProfileId);
          applySale(next.data.data);
        } else {
          applySale(result.data.data.sale);
        }
      } catch (error) {
        resilience.failPending(key);
        throw error;
      }
    });
  }, [applySale, resilience, sale, sellerProfileId, session, showMessage, withBusy]);

  const closeDialog = useCallback(() => {
    setDialog('none');
    focusBarcode();
  }, [focusBarcode]);

  const { shortcuts, setShortcuts } = usePosShortcuts(
    {
      findProduct: () => setDialog('product'),
      identifyCustomer: () => setDialog('customer'),
      changeQuantity: () => selectedItemId && setDialog('quantity'),
      applyDiscount: () => setDialog('discount'),
      suspendSale: () => sale?.canSuspend && setDialog('suspend'),
      resumeSale: () => setDialog('resume'),
      cashWithdrawal: () => setDialog('withdrawal'),
      cashSupply: () => setDialog('supply'),
      receivePayment: () => {
        if (!sale?.canReceivePayment) return;
        if (!resilience.assertOnlineForCritical('receber pagamento')) return;
        setDialog('receive');
      },
      removeItem: () => selectedItemId && setConfirmRemove(true),
      finalizeSale: () => finalizeSale(),
      closeModal: () => {
        if (confirmRemove) {
          setConfirmRemove(false);
          return;
        }
        if (dialog !== 'none') {
          closeDialog();
        }
      },
    },
    Boolean(session),
  );

  usePosScannerCapture({
    enabled: Boolean(session) && dialog === 'none' && !confirmRemove,
    prefs,
    barcodeFocused,
    onScan: submitBarcode,
    onDuplicate: () => {
      setBarcodeFeedback('duplicate');
      showMessage('Leitura duplicada ignorada', 'info');
    },
  });

  useEffect(() => {
    if (session) {
      focusBarcode();
    }
  }, [session, focusBarcode]);

  useEffect(() => {
    if (!prefs.preferFullscreen || fullscreen) {
      return;
    }
    void toggleFullscreen();
  }, [prefs.preferFullscreen]); // eslint-disable-line react-hooks/exhaustive-deps -- só na montagem/preferência

  useEffect(() => {
    if (!prefs.autoRefocus || !session || dialog !== 'none' || confirmRemove) {
      return;
    }
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        focusBarcode();
      }
    };
    const onWindowFocus = () => focusBarcode();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onWindowFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onWindowFocus);
    };
  }, [prefs.autoRefocus, session, dialog, confirmRemove, focusBarcode]);

  useEffect(() => {
    if (!barcodeFeedback) return;
    const id = window.setTimeout(() => setBarcodeFeedback(null), 1000);
    return () => window.clearTimeout(id);
  }, [barcodeFeedback]);

  if (sessionLoading) {
    return (
      <PosLayout density={prefs.density}>
        <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
          <CircularProgress />
        </Box>
      </PosLayout>
    );
  }

  if (needsOpen || !session || !terminalId) {
    return <Navigate to="/pdv/caixa/abertura" replace />;
  }

  const selectedItem = sale?.items.find((i) => i.id === selectedItemId) ?? null;
  const operatorName = user?.name ?? session.operatorName;
  const sellerDisplayName = sale?.sellerProfileName ?? sale?.sellerName ?? '—';
  const sellerDiffers =
    Boolean(sellerDisplayName && sellerDisplayName !== '—') &&
    sellerDisplayName.trim().toLowerCase() !== operatorName.trim().toLowerCase();

  return (
    <PosLayout density={prefs.density}>
      <PosHeader
        session={session}
        organizationLabel={storeCtx?.currentOrganizationId ? 'Organização' : null}
        operatorName={operatorName}
        sellerName={sellerDisplayName}
        sellerDiffersFromOperator={sellerDiffers}
        warehouseCode={sale?.warehouseCode}
        online={online}
        now={now}
        busy={busy || resilience.reconnecting}
        fullscreen={fullscreen}
        onToggleFullscreen={() => void toggleFullscreen()}
        onOpenShortcuts={() => setDialog('shortcuts')}
        onSelectSeller={() => setDialog('seller')}
      />
      {resilience.banner ? (
        <Alert
          severity={online ? 'info' : 'warning'}
          onClose={() => resilience.clearBanner()}
          action={
            !online ? undefined : (
              <Button color="inherit" size="small" onClick={() => void resilience.reconcile()}>
                Reconciliar
              </Button>
            )
          }
          sx={{ borderRadius: 0 }}
          data-testid="pos-connection-banner"
        >
          {resilience.banner}
        </Alert>
      ) : null}
      {busy || bootstrappingSale || resilience.reconnecting ? <LinearProgress sx={{ height: 3 }} /> : null}

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: prefs.density === 'compact' ? 1 : 1.5,
          p: { xs: 1, md: prefs.density === 'touch' ? 2 : 1.5 },
        }}
        onMouseDown={(e) => {
          if (!prefs.autoRefocus) return;
          const t = e.target as HTMLElement;
          if (t.closest('button, a, input, textarea, [role="button"], [role="listbox"], .MuiDialog-root')) {
            return;
          }
          focusBarcode();
        }}
      >
        <PosBarcodeInput
          ref={barcodeRef}
          value={barcode}
          onChange={setBarcode}
          onSubmitBarcode={submitBarcode}
          onFindProduct={() => setDialog('product')}
          onFindCustomer={() => setDialog('customer')}
          prefs={prefs}
          feedback={barcodeFeedback}
          onFocusChange={setBarcodeFocused}
          disabled={!sale?.canEdit || busy}
          busy={busy}
        />

        {bootstrappingSale && !sale ? (
          <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
            <CircularProgress />
          </Box>
        ) : (
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            sx={{ flex: 1, minHeight: 0 }}
          >
            <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <PosItemList
                items={sale?.items ?? []}
                selectedItemId={selectedItemId}
                onSelect={setSelectedItemId}
                density={prefs.density}
                onQuickQuantity={() => setDialog('quantity')}
              />
            </Box>
            <PosSummary sale={sale} />
          </Stack>
        )}

        <PosActionBar
          disabled={!sale}
          busy={busy}
          canEdit={Boolean(sale?.canEdit)}
          canSuspend={Boolean(sale?.canSuspend)}
          canCancel={Boolean(sale?.canCancel)}
          canReceive={Boolean(sale?.canReceivePayment)}
          hasSelection={Boolean(selectedItemId)}
          onQuantity={() => setDialog('quantity')}
          onRemove={() => setConfirmRemove(true)}
          onDiscount={() => setDialog('discount')}
          onSurcharge={() => setDialog('surcharge')}
          onCustomer={() => setDialog('customer')}
          onSuspend={() => setDialog('suspend')}
          onResume={() => setDialog('resume')}
          onDiscard={() => setDialog('discard')}
          onCancelPaid={() => setDialog('cancelPaid')}
          onReceive={() => setDialog('receive')}
          onFinalize={() => finalizeSale()}
          onSupply={() => setDialog('supply')}
          onWithdrawal={() => setDialog('withdrawal')}
          onMovements={() => setDialog('movements')}
        />
        <CanAccess anyOf={[PERMISSIONS.POS_CLOSE_CASH, PERMISSIONS.POS_FORCE_CLOSE_CASH]}>
          <Button
            component={RouterLink}
            to="/pdv/caixa/fechamento"
            variant="outlined"
            color="warning"
            sx={{ alignSelf: 'flex-start', minHeight: 48 }}
          >
            Fechar caixa
          </Button>
        </CanAccess>
      </Box>

      <PosProductSearchDialog
        open={dialog === 'product'}
        onClose={closeDialog}
        onSelect={addProduct}
      />
      <PosCustomerDialog
        open={dialog === 'customer'}
        onClose={closeDialog}
        onSelect={setCustomer}
        onClear={sale?.customerId ? clearCustomer : undefined}
      />
      <PosPromptDialog
        open={dialog === 'quantity'}
        title="Alterar quantidade (F4)"
        label="Nova quantidade"
        initialValue={selectedItem ? String(selectedItem.quantity) : '1'}
        onClose={closeDialog}
        onConfirm={changeQuantity}
        loading={busy}
      />
      <PosPromptDialog
        open={dialog === 'discount'}
        title={selectedItemId ? 'Desconto do item (F5)' : 'Desconto da venda (F5)'}
        label="Valor do desconto (oficial na API)"
        initialValue="0"
        onClose={closeDialog}
        onConfirm={applyDiscount}
        loading={busy}
      />
      <PosPromptDialog
        open={dialog === 'surcharge'}
        title="Acréscimo da venda"
        label="Valor do acréscimo (oficial na API)"
        initialValue={sale ? String(sale.surchargeAmount ?? 0) : '0'}
        onClose={closeDialog}
        onConfirm={applySurcharge}
        loading={busy}
      />
      <PosPromptDialog
        open={dialog === 'suspend'}
        title="Suspender venda (F6)"
        label="Motivo"
        initialValue=""
        confirmLabel="Suspender"
        onClose={closeDialog}
        onConfirm={suspendSale}
        loading={busy}
      />
      <PosPromptDialog
        open={dialog === 'discard'}
        title="Cancelar venda em rascunho"
        label="Motivo (obrigatório)"
        initialValue=""
        confirmLabel="Cancelar venda"
        onClose={closeDialog}
        onConfirm={discardSale}
        loading={busy}
      />
      <PosCancelPaidDialog
        open={dialog === 'cancelPaid'}
        onClose={closeDialog}
        onCompleted={() => {
          showMessage('Venda cancelada — estoque/caixa atualizados pela API', 'success');
        }}
      />
      {session ? (
        <PosResumeDialog
          open={dialog === 'resume'}
          cashSessionId={session.id}
          storeId={session.storeId}
          onClose={closeDialog}
          onRecovered={resumeSale}
        />
      ) : null}
      {sale ? (
        <PosReceiveDialog
          open={dialog === 'receive'}
          sale={sale}
          online={online}
          onNetworkFailure={resilience.noteNetworkFailure}
          trackPending={resilience.trackPending}
          confirmPending={resilience.confirmPending}
          failPending={resilience.failPending}
          onClose={closeDialog}
          onPaid={(next) => {
            if (next.status === 'PAID' || next.status === 'CONFIRMED') {
              if (session) {
                void withBusy(async () => {
                  const started = await posSalesApi.start(session.id, sellerProfileId);
                  applySale(started.data.data);
                });
              } else {
                applySale(next);
              }
            } else {
              void refreshSale();
            }
          }}
        />
      ) : null}
      <PosCashMovementDialog
        open={dialog === 'supply'}
        kind="supply"
        cashSessionId={session.id}
        onClose={closeDialog}
        onDone={() => undefined}
      />
      <PosCashMovementDialog
        open={dialog === 'withdrawal'}
        kind="withdrawal"
        cashSessionId={session.id}
        onClose={closeDialog}
        onDone={() => undefined}
      />
      <PosCashMovementsHistoryDialog
        open={dialog === 'movements'}
        cashSessionId={session.id}
        onClose={closeDialog}
      />
      <PosSettingsDialog
        open={dialog === 'shortcuts'}
        shortcuts={shortcuts}
        prefs={prefs}
        onClose={closeDialog}
        onChangeShortcuts={setShortcuts}
        onChangePrefs={(next) => {
          setPrefs(next);
          savePosOperatorPrefs(next);
        }}
      />
      <PosSellerDialog
        open={dialog === 'seller'}
        sellers={authorizedSellers}
        selectedSellerProfileId={sellerProfileId ?? sale?.sellerProfileId}
        loading={sellersLoading}
        onClose={closeDialog}
        onSelect={selectSeller}
      />
      <ConfirmDialog
        open={confirmRemove}
        title="Remover item"
        description="Confirma a remoção do item selecionado? Esta ação chama a API e não é um estorno financeiro."
        confirmLabel="Remover"
        loading={busy}
        onCancel={() => {
          setConfirmRemove(false);
          focusBarcode();
        }}
        onConfirm={removeSelected}
      />
    </PosLayout>
  );
}
