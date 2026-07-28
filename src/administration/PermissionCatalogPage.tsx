import { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Paper,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { accessGroupsApi, type CatalogModule } from '@/accessGroups/accessGroupsApi';

export function PermissionCatalogPage() {
  const { showError } = useGlobalError();
  const [modules, setModules] = useState<CatalogModule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void accessGroupsApi
      .catalog()
      .then((res) => setModules(res.data.data.modules ?? []))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  if (loading) return <PageLoader />;

  return (
    <Box>
      <Typography variant="h5" mb={2}>
        Catálogo de permissões
      </Typography>
      {modules.map((mod) => (
        <Accordion key={mod.id} defaultExpanded={false}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography fontWeight={600}>
              {mod.name} ({mod.code})
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            {mod.resources.map((res) => (
              <Paper key={res.id} variant="outlined" sx={{ p: 2, mb: 1 }}>
                <Typography variant="subtitle2" mb={1}>
                  {res.name}
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {res.actions.map((a) => (
                    <Chip key={a.permissionId} size="small" label={`${a.name} · ${a.permissionCode}`} />
                  ))}
                </Box>
              </Paper>
            ))}
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}
