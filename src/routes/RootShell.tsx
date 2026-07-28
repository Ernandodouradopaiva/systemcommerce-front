import { Outlet } from 'react-router-dom';
import { SessionRedirect } from '@/auth/SessionRedirect';

export function RootShell() {
  return (
    <>
      <SessionRedirect />
      <Outlet />
    </>
  );
}
