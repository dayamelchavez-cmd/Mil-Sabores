import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TipoMovimiento } from '../common/constants/enums';
import { CreateEntradaDto } from './dto/create-entrada.dto';

@Injectable()
export class InventarioService {
  constructor(private readonly prisma: PrismaService) {}

  // RF-17 / RN-07: solo Administrador registra entradas; suman al stock del producto.
  async registrarEntrada(dto: CreateEntradaDto, usuarioId: number) {
    const producto = await this.prisma.producto.findUnique({ where: { id: dto.productoId } });
    if (!producto) {
      throw new NotFoundException('Producto no encontrado');
    }

    return this.prisma.$transaction(async (tx) => {
      const productoActualizado = await tx.producto.update({
        where: { id: dto.productoId },
        data: { stockActual: { increment: dto.cantidad } },
      });

      const movimiento = await tx.movimientoInventario.create({
        data: {
          productoId: dto.productoId,
          tipoMovimiento: TipoMovimiento.Entrada,
          cantidad: dto.cantidad,
          usuarioId,
        },
      });

      return { producto: productoActualizado, movimiento };
    });
  }

  // RF-18: consultar stock actual por producto.
  findStockPorProducto(productoId: number) {
    return this.prisma.producto.findUnique({
      where: { id: productoId },
      select: { id: true, nombre: true, unidadVenta: true, stockActual: true },
    });
  }

  findStockActual() {
    return this.prisma.producto.findMany({
      where: { activo: true },
      select: { id: true, nombre: true, clasificacion: true, unidadVenta: true, stockActual: true },
      orderBy: { nombre: 'asc' },
    });
  }

  findMovimientos(productoId?: number) {
    return this.prisma.movimientoInventario.findMany({
      where: productoId ? { productoId } : undefined,
      include: { producto: true, usuario: { select: { id: true, nombreUsuario: true } } },
      orderBy: { fecha: 'desc' },
    });
  }
}
