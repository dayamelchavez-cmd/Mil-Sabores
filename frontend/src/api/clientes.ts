import { apiClient } from './client';
import type { Cliente } from '../types';

export interface ClienteInput {
  nombre: string;
  contacto?: string;
}

export const clientesApi = {
  listar: () => apiClient.get<Cliente[]>('/clientes').then((r) => r.data),
  crear: (data: ClienteInput) => apiClient.post<Cliente>('/clientes', data).then((r) => r.data),
  actualizar: (id: number, data: Partial<ClienteInput>) =>
    apiClient.patch<Cliente>(`/clientes/${id}`, data).then((r) => r.data),
  eliminar: (id: number) => apiClient.delete(`/clientes/${id}`).then((r) => r.data),
};
