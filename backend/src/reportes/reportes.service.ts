import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ReporteVentasQueryDto } from './dto/reporte-ventas-query.dto';

@Injectable()
export class ReportesService {
  constructor(private readonly prisma: PrismaService) {}

  // RF-27: reporte de ventas filtrable por rango de fechas.
  reporteVentas(query: ReporteVentasQueryDto) {
    const fecha: { gte?: Date; lte?: Date } = {};
    if (query.desde) fecha.gte = new Date(query.desde);
    if (query.hasta) fecha.lte = new Date(query.hasta);

    return this.prisma.venta.findMany({
      where: Object.keys(fecha).length ? { fecha } : undefined,
      include: { detalles: true, cliente: true, usuario: { select: { id: true, nombreUsuario: true } } },
      orderBy: { fecha: 'desc' },
    });
  }

  // RF-28: reporte de inventario actual (stock por producto).
  reporteInventario() {
    return this.prisma.producto.findMany({
      where: { activo: true },
      select: { id: true, nombre: true, clasificacion: true, unidadVenta: true, stockActual: true },
      orderBy: { nombre: 'asc' },
    });
  }

  // RF-29: reporte de listado de clientes.
  reporteClientes() {
    return this.prisma.cliente.findMany({ orderBy: { nombre: 'asc' } });
  }
}
