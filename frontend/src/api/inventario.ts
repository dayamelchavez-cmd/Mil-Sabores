import { apiClient } from './client';
import type { MovimientoInventario, Producto } from '../types';

export type StockProducto = Pick<Producto, 'id' | 'nombre' | 'clasificacion' | 'unidadVenta' | 'stockActual'>;

export const inventarioApi = {
  stockActual: () => apiClient.get<StockProducto[]>('/inventario/stock').then((r) => r.data),
  registrarEntrada: (productoId: number, cantidad: number) =>
    apiClient.post('/inventario/entradas', { productoId, cantidad }).then((r) => r.data),
  movimientos: () =>
    apiClient.get<MovimientoInventario[]>('/inventario/movimientos').then((r) => r.data),
};
