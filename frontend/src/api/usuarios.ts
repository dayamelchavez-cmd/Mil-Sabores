import { apiClient } from './client';
import type { RolUsuario, Usuario } from '../types';

export interface CreateUsuarioInput {
  nombreUsuario: string;
  contrasena: string;
  rol: RolUsuario;
}

export const usuariosApi = {
  listar: () => apiClient.get<Usuario[]>('/usuarios').then((r) => r.data),
  crear: (data: CreateUsuarioInput) => apiClient.post<Usuario>('/usuarios', data).then((r) => r.data),
};
