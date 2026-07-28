import { Box } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import { brandGradients } from '@/app/designTokens';
import { systemLogo } from '@/assets/brand';

export function AuthLayout() {
  const { pathname } = useLocation();
  const isLogin = pathname === '/login';

  if (isLogin) {
    return <Outlet />;
  }

  return (
    <Box
      minHeight="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={2}
      py={4}
      sx={{
        background: brandGradients.sidebar,
        backgroundImage:
          'radial-gradient(circle at 15% 20%, rgba(99,102,241,0.18), transparent 40%), radial-gradient(circle at 85% 10%, rgba(139,92,246,0.2), transparent 42%), linear-gradient(180deg, #0B0E14 0%, #121826 100%)',
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 460 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mb: 3,
          }}
        >
          <Box
            component="img"
            src={systemLogo}
            alt="System Commerce"
            sx={{ width: 280, maxWidth: '90%', height: 'auto', objectFit: 'contain' }}
          />
        </Box>
        <Outlet />
      </Box>
    </Box>
  );
}
