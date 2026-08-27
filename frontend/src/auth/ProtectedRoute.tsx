import { Navigate, Outlet } from 'react-router-dom';
import type { RolUsuario } from '../types';
import { useAuth } from './AuthContext';

export function ProtectedRoute({ rolesPermitidos }: { rolesPermitidos?: RolUsuario[] }) {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    return <Navigate to="/app" replace />;
  }

  return <Outlet />;
}
