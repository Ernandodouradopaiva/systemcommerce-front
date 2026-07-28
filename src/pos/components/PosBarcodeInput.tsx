import SearchIcon from '@mui/icons-material/Search';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import {
  Box,
  Button,
  Stack,
  TextField,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  acceptScan,
  createDuplicateGuard,
  isFinishKey,
  updateInterCharTiming,
} from '@/pos/posBarcodeGuard';
import type { PosOperatorPrefs } from '@/pos/posOperatorPrefs';
import { playPosSound } from '@/pos/posSounds';

export type PosBarcodeFeedback = 'success' | 'error' | 'duplicate' | null;

export type PosBarcodeInputHandle = {
  focus: () => void;
  clear: () => void;
  flash: (kind: Exclude<PosBarcodeFeedback, null>) => void;
};

type PosBarcodeInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmitBarcode: (code: string) => void;
  onFindProduct: () => void;
  onFindCustomer: () => void;
  prefs: PosOperatorPrefs;
  /** Feedback controlado pelo pai (ex.: produto inexistente). */
  feedback?: PosBarcodeFeedback;
  onFocusChange?: (focused: boolean) => void;
  disabled?: boolean;
  busy?: boolean;
};

export const PosBarcodeInput = forwardRef<PosBarcodeInputHandle, PosBarcodeInputProps>(
  function PosBarcodeInput(
    {
      value,
      onChange,
      onSubmitBarcode,
      onFindProduct,
      onFindCustomer,
      prefs,
      disabled,
      busy,
      feedback = null,
      onFocusChange,
    },
    ref,
  ) {
    const inputRef = useRef<HTMLInputElement>(null);
    const guardRef = useRef(createDuplicateGuard());
    const lastCharAtRef = useRef<number | null>(null);
    const [localFeedback, setLocalFeedback] = useState<PosBarcodeFeedback>(null);

    const activeFeedback = feedback ?? localFeedback;

    useImperativeHandle(ref, () => ({
      focus: () => {
        inputRef.current?.focus();
        inputRef.current?.select();
      },
      clear: () => onChange(''),
      flash: (kind) => {
        setLocalFeedback(kind);
        playPosSound(kind === 'error' ? 'error' : kind, prefs.soundEnabled, prefs.soundVolume);
      },
    }));

    useEffect(() => {
      if (!activeFeedback) return;
      const id = window.setTimeout(() => setLocalFeedback(null), 900);
      return () => window.clearTimeout(id);
    }, [activeFeedback]);

    const trySubmit = (raw: string) => {
      const code = raw.trim();
      if (!code || disabled || busy) {
        return;
      }
      const now = performance.now();
      if (!acceptScan(guardRef.current, code, now, prefs.duplicateGuardMs)) {
        setLocalFeedback('duplicate');
        playPosSound('duplicate', prefs.soundEnabled, prefs.soundVolume);
        onChange('');
        lastCharAtRef.current = null;
        return;
      }
      onSubmitBarcode(code);
      lastCharAtRef.current = null;
    };

    const submit = (event?: FormEvent) => {
      event?.preventDefault();
      trySubmit(value);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      const now = performance.now();
      if (isFinishKey(event.key, prefs.finishKey)) {
        event.preventDefault();
        submit();
        return;
      }
      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const timing = updateInterCharTiming(lastCharAtRef.current, now, prefs.interCharMs);
        lastCharAtRef.current = timing.lastCharAt;
      }
    };

    const feedbackSx: SxProps<Theme> =
      activeFeedback === 'success'
        ? {
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: 'success.main', borderWidth: 2 },
              bgcolor: 'success.50',
            },
          }
        : activeFeedback === 'error'
          ? {
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'error.main', borderWidth: 2 },
                bgcolor: 'error.50',
              },
            }
          : activeFeedback === 'duplicate'
            ? {
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'warning.main', borderWidth: 2 },
                  bgcolor: 'warning.50',
                },
              }
            : {};

    const touch = prefs.density === 'touch';

    return (
      <Box component="form" onSubmit={submit} sx={{ width: '100%' }} data-testid="pos-barcode-form">
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }}>
          <TextField
            inputRef={inputRef}
            label="Leitura contínua — código de barras / SKU"
            placeholder={`Leia o código · finalize com ${prefs.finishKey}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            onFocus={() => onFocusChange?.(true)}
            onBlur={() => onFocusChange?.(false)}
            disabled={disabled}
            autoComplete="off"
            fullWidth
            size={prefs.density === 'compact' ? 'small' : 'medium'}
            error={activeFeedback === 'error'}
            helperText={
              activeFeedback === 'duplicate'
                ? 'Leitura duplicada ignorada'
                : activeFeedback === 'error'
                  ? 'Código não encontrado / recusado pela API'
                  : activeFeedback === 'success'
                    ? 'Item incluído'
                    : 'Leitor USB (teclado) · sem biblioteca externa · validação na API'
            }
            inputProps={{
              'aria-label': 'Código de barras — leitura contínua',
              'data-testid': 'pos-barcode-input',
              inputMode: prefs.density === 'touch' ? 'none' : 'text',
              autoCorrect: 'off',
              autoCapitalize: 'off',
              spellCheck: false,
            }}
            sx={{
              ...feedbackSx,
              '& .MuiInputBase-input': {
                fontSize: touch ? '1.6rem' : prefs.density === 'compact' ? '1.1rem' : { xs: '1.25rem', md: '1.5rem' },
                fontWeight: 600,
                letterSpacing: 0.5,
                py: touch ? 2 : 1.5,
              },
            }}
          />
          <Stack direction="row" spacing={1} flexShrink={0}>
            <Button
              type="submit"
              variant="contained"
              disabled={disabled || busy || !value.trim()}
              sx={{ minHeight: touch ? 56 : 52, minWidth: touch ? 96 : undefined, px: 3, fontSize: '1rem' }}
              data-testid="pos-barcode-submit"
            >
              Incluir
            </Button>
            <Button
              variant="outlined"
              startIcon={<SearchIcon />}
              onClick={onFindProduct}
              disabled={disabled}
              sx={{ minHeight: touch ? 56 : 52 }}
            >
              F2 Produto
            </Button>
            <Button
              variant="outlined"
              startIcon={<PersonSearchIcon />}
              onClick={onFindCustomer}
              disabled={disabled}
              sx={{ minHeight: touch ? 56 : 52 }}
            >
              F3 Cliente
            </Button>
          </Stack>
        </Stack>
        {activeFeedback === 'success' ? (
          <Typography variant="caption" color="success.main" data-testid="pos-barcode-flash-success">
            OK
          </Typography>
        ) : null}
      </Box>
    );
  },
);
