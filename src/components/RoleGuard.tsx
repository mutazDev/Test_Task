import type { ReactNode } from 'react';
import type { Permission } from '../types/index.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface RoleGuardProps {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}

export default function RoleGuard({ permission, children, fallback = null }: RoleGuardProps) {
  const { can } = useAuth();
  return can(permission) ? <>{children}</> : <>{fallback}</>;
}
