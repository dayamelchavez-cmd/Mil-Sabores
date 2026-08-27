import { apiClient } from './client';
import type { Usuario } from '../types';

export interface LoginResponse {
  accessToken: string;
  usuario: Usuario;
}

export function login(nombreUsuario: string, contrasena: string) {
  return apiClient.post<LoginResponse>('/auth/login', { nombreUsuario, contrasena }).then((r) => r.data);
}
