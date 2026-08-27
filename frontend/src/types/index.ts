export type RolUsuario = 'Administrador' | 'Vendedor';
export type UnidadVenta = 'Unidad' | 'Peso';
export type TipoMovimiento = 'Entrada' | 'Salida';

export interface Usuario {
  id: number;
  nombreUsuario: string;
  rol: RolUsuario;
  creadoEn?: string;
}

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string | null;
  clasificacion: string;
  unidadVenta: UnidadVenta;
  precioUnitario: string;
  stockActual: string;
  activo: boolean;
}

export interface Cliente {
  id: number;
  nombre: string;
  contacto: string | null;
}

export interface DetalleVenta {
  id: number;
  ventaId: number;
  productoId: number;
  cantidad: string;
  precioUnitario: string;
  subtotal: string;
  producto?: Producto;
}

export interface Venta {
  id: number;
  fecha: string;
  clienteId: number;
  usuarioId: number;
  total: string;
  cliente: Cliente;
  usuario: { id: number; nombreUsuario: string };
  detalles: DetalleVenta[];
}

export interface MovimientoInventario {
  id: number;
  productoId: number;
  tipoMovimiento: TipoMovimiento;
  cantidad: string;
  fecha: string;
  usuarioId: number;
  ventaId: number | null;
  producto?: Producto;
  usuario?: { id: number; nombreUsuario: string };
}
