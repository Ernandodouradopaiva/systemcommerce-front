import {

  Dialog,

  DialogContent,

  DialogTitle,

  List,

  ListItemButton,

  ListItemText,

  Typography,

} from '@mui/material';

import type { Seller } from '@/sales/types';



type PosSellerDialogProps = {

  open: boolean;

  sellers: Seller[];

  selectedSellerProfileId?: string | null;

  loading?: boolean;

  onClose: () => void;

  onSelect: (seller: Seller) => void;

};



export function PosSellerDialog({

  open,

  sellers,

  selectedSellerProfileId,

  loading = false,

  onClose,

  onSelect,

}: PosSellerDialogProps) {

  return (

    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>

      <DialogTitle>Vendedor da venda</DialogTitle>

      <DialogContent sx={{ px: 0, pb: 2 }}>

        {loading ? (

          <Typography sx={{ px: 3, py: 2 }}>Carregando vendedores autorizados...</Typography>

        ) : sellers.length === 0 ? (

          <Typography sx={{ px: 3, py: 2 }} color="text.secondary">

            Nenhum vendedor autorizado para esta loja.

          </Typography>

        ) : (

          <List dense>

            {sellers.map((seller) => (

              <ListItemButton

                key={seller.id}

                selected={seller.id === selectedSellerProfileId}

                onClick={() => onSelect(seller)}

              >

                <ListItemText

                  primary={`${seller.sellerCode} — ${seller.employeeName}`}

                  secondary={seller.employeeRegistration || undefined}

                />

              </ListItemButton>

            ))}

          </List>

        )}

      </DialogContent>

    </Dialog>

  );

}


