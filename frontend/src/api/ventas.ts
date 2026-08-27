import { apiClient } from './client';
import type { Venta } from '../types';

export interface DetalleVentaInput {
  productoId: number;
  cantidad: number;
}

export interface CreateVentaInput {
  clienteId?: number;
  detalles: DetalleVentaInput[];
}

export const ventasApi = {
  listar: () => apiClient.get<Venta[]>('/ventas').then((r) => r.data),
  crear: (data: CreateVentaInput) => apiClient.post<Venta>('/ventas', data).then((r) => r.data),
};
