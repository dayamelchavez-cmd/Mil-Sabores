import { apiClient } from './client';
import type { Cliente, Venta } from '../types';
import type { StockProducto } from './inventario';

export const reportesApi = {
  ventas: (desde?: string, hasta?: string) =>
    apiClient
      .get<Venta[]>('/reportes/ventas', { params: { desde: desde || undefined, hasta: hasta || undefined } })
      .then((r) => r.data),
  inventario: () => apiClient.get<StockProducto[]>('/reportes/inventario').then((r) => r.data),
  clientes: () => apiClient.get<Cliente[]>('/reportes/clientes').then((r) => r.data),
};
