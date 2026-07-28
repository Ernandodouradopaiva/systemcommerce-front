import { useEffect, useState } from 'react';
import { Box, List, ListItemButton, ListItemText, Typography } from '@mui/material';
import { NavLink } from 'react-router-dom';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

export type AuthorizedMenuItem = {
  module: string;
  item: string;
  path: string;
  icon: string;
  order: number;
  requiredPermissions: string[];
  storeContext: string;
  allowedActions: string[];
};

export function AuthorizedMenu() {
  const [items, setItems] = useState<AuthorizedMenuItem[]>([]);

  useEffect(() => {
    void http
      .get<ApiResponse<AuthorizedMenuItem[]>>('/api/v1/me/menus')
      .then((res) => setItems(res.data.data ?? []))
      .catch(() => setItems([]));
  }, []);

  const modules = [...new Set(items.map((i) => i.module))];

  return (
    <Box>
      {modules.map((mod) => {
        const group = items.filter((i) => i.module === mod);
        if (group.length === 0) return null;
        return (
          <Box key={mod} mb={1}>
            <Typography variant="caption" color="text.secondary" sx={{ px: 2 }}>
              {mod}
            </Typography>
            <List dense disablePadding>
              {group
                .sort((a, b) => a.order - b.order)
                .map((item) => (
                  <ListItemButton
                    key={item.path}
                    component={NavLink}
                    to={item.path}
                    sx={{ borderRadius: 1, mx: 1 }}
                  >
                    <ListItemText primary={item.item} secondary={item.allowedActions.join(', ')} />
                  </ListItemButton>
                ))}
            </List>
          </Box>
        );
      })}
    </Box>
  );
}
