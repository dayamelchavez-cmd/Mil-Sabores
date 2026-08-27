import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Usuario } from '../types';
import { login as loginRequest } from '../api/auth';

interface AuthContextValue {
  usuario: Usuario | null;
  login: (nombreUsuario: string, contrasena: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const raw = localStorage.getItem('usuario');
    return raw ? (JSON.parse(raw) as Usuario) : null;
  });

  const value = useMemo<AuthContextValue>(
    () => ({
      usuario,
      login: async (nombreUsuario, contrasena) => {
        const respuesta = await loginRequest(nombreUsuario, contrasena);
        localStorage.setItem('accessToken', respuesta.accessToken);
        localStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
        setUsuario(respuesta.usuario);
      },
      logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('usuario');
        setUsuario(null);
      },
    }),
    [usuario],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
