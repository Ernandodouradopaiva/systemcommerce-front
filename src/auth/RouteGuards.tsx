import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '@/auth/AuthContext';

export function PublicOnlyRoute() {
  const { isAuthenticated, status } = useAuth();
  const location = useLocation();

  if (status === 'bootstrapping') {
    return (
      <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center">
        <CircularProgress />
      </Box>
    );
  }

  if (isAuthenticated) {
    const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard';
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}

export function ProtectedRoute({ permissions }: { permissions?: string[] }) {
  const { isAuthenticated, status, hasAnyPermission } = useAuth();
  const location = useLocation();

  if (status === 'bootstrapping') {
    return (
      <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (permissions && permissions.length > 0 && !hasAnyPermission(permissions)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
