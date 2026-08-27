import { apiClient } from './client';
import type { Producto, UnidadVenta } from '../types';

export interface CreateProductoInput {
  nombre: string;
  descripcion?: string;
  clasificacion: string;
  unidadVenta: UnidadVenta;
  precioUnitario: number;
}

export type UpdateProductoInput = Partial<CreateProductoInput>;

export interface EliminarProductoResultado {
  accion: 'eliminado' | 'desactivado';
  producto: Producto;
}

export const productosApi = {
  listar: () => apiClient.get<Producto[]>('/productos').then((r) => r.data),
  crear: (data: CreateProductoInput) => apiClient.post<Producto>('/productos', data).then((r) => r.data),
  actualizar: (id: number, data: UpdateProductoInput) =>
    apiClient.patch<Producto>(`/productos/${id}`, data).then((r) => r.data),
  eliminar: (id: number) =>
    apiClient.delete<EliminarProductoResultado>(`/productos/${id}`).then((r) => r.data),
  reactivar: (id: number) => apiClient.patch<Producto>(`/productos/${id}/reactivar`).then((r) => r.data),
};
