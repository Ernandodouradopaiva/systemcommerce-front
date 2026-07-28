import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';

const PUBLIC_PREFIXES = [
  '/login',
  '/forgot-password',
  '/reset-password',
  '/401',
  '/403',
  '/500',
];

/** Garante redirecionamento ao login quando a sessão é invalidada (token expirado etc.). */
export function SessionRedirect() {
  const { status, isAuthenticated, sessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (status === 'bootstrapping' || isAuthenticated) {
      return;
    }

    const isPublic = PUBLIC_PREFIXES.some((prefix) => location.pathname.startsWith(prefix));
    if (isPublic) {
      return;
    }

    navigate('/login', {
      replace: true,
      state: {
        from: location.pathname,
        message: sessionMessage ?? undefined,
      },
    });
  }, [status, isAuthenticated, location.pathname, navigate, sessionMessage]);

  return null;
}
