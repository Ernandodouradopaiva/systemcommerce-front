import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import BookmarkAddedOutlinedIcon from '@mui/icons-material/BookmarkAddedOutlined';
import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import ChecklistOutlinedIcon from '@mui/icons-material/ChecklistOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import LoyaltyOutlinedIcon from '@mui/icons-material/LoyaltyOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import OutboundOutlinedIcon from '@mui/icons-material/OutboundOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import PrecisionManufacturingOutlinedIcon from '@mui/icons-material/PrecisionManufacturingOutlined';
import RequestQuoteOutlinedIcon from '@mui/icons-material/RequestQuoteOutlined';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import ShoppingCartCheckoutOutlinedIcon from '@mui/icons-material/ShoppingCartCheckoutOutlined';
import StraightenOutlinedIcon from '@mui/icons-material/StraightenOutlined';
import ViewModuleOutlinedIcon from '@mui/icons-material/ViewModuleOutlined';
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import {
  AppBar,
  Avatar,
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { filterNavItems, groupNavItems, NAV_ITEMS } from '@/auth/navConfig';
import { brandGradients } from '@/app/designTokens';
import { systemLogo } from '@/assets/brand';
import { StoreSelector } from '@/storeContext/StoreSelector';

const DRAWER_WIDTH = 280;

const ICONS: Record<string, ReactNode> = {
  '/dashboard': <DashboardOutlinedIcon />,
  '/users': <PeopleOutlineIcon />,
  '/access-groups': <PeopleOutlineIcon />,
  '/administracao/grupos': <PeopleOutlineIcon />,
  '/administracao/usuarios': <PeopleOutlineIcon />,
  '/employees': <BadgeOutlinedIcon />,
  '/sellers': <SellOutlinedIcon />,
  '/customers': <PersonOutlineIcon />,
  '/suppliers': <LocalShippingOutlinedIcon />,
  '/carriers': <OutboundOutlinedIcon />,
  '/quotes': <RequestQuoteOutlinedIcon />,
  '/sales-orders': <ShoppingCartCheckoutOutlinedIcon />,
  '/sales': <PointOfSaleIcon />,
  '/categories': <AccountTreeOutlinedIcon />,
  '/products': <CategoryOutlinedIcon />,
  '/brands': <LoyaltyOutlinedIcon />,
  '/manufacturers': <PrecisionManufacturingOutlinedIcon />,
  '/product-lines': <ViewModuleOutlinedIcon />,
  '/units-of-measure': <StraightenOutlinedIcon />,
  '/price-tables': <LocalOfferOutlinedIcon />,
  '/price-tables/simulator': <CalculateOutlinedIcon />,
  '/coupons': <ConfirmationNumberOutlinedIcon />,
  '/inventory': <Inventory2OutlinedIcon />,
  '/warehouses': <WarehouseOutlinedIcon />,
  '/stock-reservations': <BookmarkAddedOutlinedIcon />,
  '/picking-orders': <ChecklistOutlinedIcon />,
  '/shipments': <LocalShippingOutlinedIcon />,
  '/reports': <AssessmentOutlinedIcon />,
  '/audit-logs': <HistoryOutlinedIcon />,
};

function userInitials(name?: string | null) {
  if (!name?.trim()) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function SideNav({
  onNavigate,
  permissions,
  userName,
  onLogout,
}: {
  onNavigate?: () => void;
  permissions: string[];
  userName?: string | null;
  onLogout: () => void;
}) {
  const items = useMemo(() => filterNavItems(NAV_ITEMS, permissions), [permissions]);
  const groups = useMemo(() => groupNavItems(items), [items]);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ px: 2, minHeight: { xs: 96, sm: 108 }, py: 2.5 }}>
        <Box
          component="img"
          src={systemLogo}
          alt="System Commerce"
          sx={{
            width: '100%',
            maxWidth: '100%',
            height: 'auto',
            maxHeight: 88,
            objectFit: 'contain',
            objectPosition: 'left center',
          }}
        />
      </Toolbar>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 2 }} />

      <List sx={{ px: 1.5, py: 2, flexGrow: 1, overflowY: 'auto' }}>
        {groups.map(({ group, items: groupItems }) => (
          <Box key={group} sx={{ mb: 1 }}>
            <Typography
              sx={{
                px: 1.5,
                pb: 1,
                pt: 1,
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'rgba(148,163,184,0.85)',
              }}
            >
              {group}
            </Typography>
            {groupItems.map((item) => (
              <ListItemButton
                key={item.to}
                component={NavLink}
                to={item.to}
                onClick={onNavigate}
                sx={{
                  borderRadius: 2.5,
                  mb: 0.5,
                  py: 1.1,
                  color: 'rgba(226,232,240,0.88)',
                  transition: 'all 0.18s ease',
                  '& .MuiListItemIcon-root': { color: 'rgba(148,163,184,0.95)' },
                  '&.active': {
                    color: '#F8FAFC',
                    background: brandGradients.navActive,
                    boxShadow: 'inset 3px 0 0 #818CF8',
                    '& .MuiListItemIcon-root': { color: '#A5B4FC' },
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    color: '#F8FAFC',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 42 }}>{ICONS[item.to]}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontWeight: 500, fontSize: '0.925rem' }}
                />
              </ListItemButton>
            ))}
          </Box>
        ))}
      </List>

      <Box sx={{ p: 2, mt: 'auto' }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 3,
            bgcolor: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar
              sx={{
                width: 40,
                height: 40,
                fontSize: '0.875rem',
                fontWeight: 700,
                background: brandGradients.icon,
                boxShadow: '0 4px 16px rgba(99,102,241,0.35)',
              }}
            >
              {userInitials(userName)}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                noWrap
                sx={{ fontWeight: 600, fontSize: '0.875rem', color: '#F1F5F9' }}
              >
                {userName}
              </Typography>
              <Typography noWrap sx={{ fontSize: '0.75rem', color: 'rgba(148,163,184,0.9)' }}>
                Sessão ativa
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={onLogout}
              aria-label="Sair"
              sx={{
                color: 'rgba(203,213,225,0.9)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', color: '#FCA5A5' },
              }}
            >
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

export function AppLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const permissions = user?.permissions ?? [];

  const handleLogout = () => {
    setAnchorEl(null);
    void logout().then(() => navigate('/login', { replace: true }));
  };

  const drawerPaperSx = {
    width: DRAWER_WIDTH,
    boxSizing: 'border-box' as const,
    borderRight: 'none',
    background: brandGradients.sidebar,
    color: '#F8FAFC',
    boxShadow: '4px 0 32px rgba(11,14,20,0.24)',
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        color="transparent"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid',
          borderColor: 'rgba(226,232,240,0.9)',
          backgroundColor: 'rgba(255,255,255,0.82)',
        }}
      >
        <Toolbar sx={{ gap: 2, justifyContent: 'space-between', minHeight: { xs: 64, sm: 72 } }}>
          <Stack direction="row" alignItems="center" spacing={2} sx={{ minWidth: 0, flex: 1 }}>
            {isMobile ? (
              <IconButton
                edge="start"
                onClick={() => setMobileOpen(true)}
                aria-label="Abrir menu"
                sx={{ color: 'text.primary' }}
              >
                <MenuIcon />
              </IconButton>
            ) : null}
            <StoreSelector />
          </Stack>

          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{
              cursor: 'pointer',
              px: 1.5,
              py: 0.75,
              borderRadius: 999,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              transition: 'box-shadow 0.2s ease',
              '&:hover': { boxShadow: '0 4px 16px rgba(15,23,42,0.08)' },
            }}
            onClick={(event) => setAnchorEl(event.currentTarget)}
            aria-label="Menu do usuário"
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                fontSize: '0.8rem',
                fontWeight: 700,
                background: brandGradients.icon,
              }}
            >
              {userInitials(user?.name)}
            </Avatar>
            <Box textAlign="left" sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2" fontWeight={600} color="text.primary" lineHeight={1.2}>
                {user?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" lineHeight={1.2}>
                {user?.login}
              </Typography>
            </Box>
            <Stack direction="row" spacing={0.5} sx={{ display: { xs: 'none', lg: 'flex' } }}>
              {(user?.roles ?? []).slice(0, 2).map((role) => (
                <Chip key={role} size="small" label={role} variant="outlined" />
              ))}
            </Stack>
          </Stack>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <MenuItem disabled>
              <Stack>
                <Typography variant="subtitle2">{user?.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email}
                </Typography>
              </Stack>
            </MenuItem>
            <Divider />
            <MenuItem disabled>
              <Stack direction="row" gap={0.5} flexWrap="wrap" maxWidth={240}>
                {(user?.roles ?? []).map((role) => (
                  <Chip key={role} size="small" label={role} />
                ))}
              </Stack>
            </MenuItem>
            <Divider />
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                navigate('/account/password');
              }}
            >
              <ListItemIcon>
                <KeyOutlinedIcon fontSize="small" />
              </ListItemIcon>
              Alterar senha
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Sair
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': drawerPaperSx,
          }}
        >
          <SideNav
            permissions={permissions}
            userName={user?.name}
            onLogout={handleLogout}
            onNavigate={() => setMobileOpen(false)}
          />
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': drawerPaperSx,
          }}
        >
          <SideNav permissions={permissions} userName={user?.name} onLogout={handleLogout} />
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 2.5, md: 3.5 },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: { xs: 8, sm: 9 },
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
