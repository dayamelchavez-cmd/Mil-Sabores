import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TipoMovimiento } from '../common/constants/enums';
import { CLIENTE_CONSUMIDOR_FINAL_ID } from '../clientes/clientes.service';
import { CreateVentaDto } from './dto/create-venta.dto';

@Injectable()
export class VentasService {
  constructor(private readonly prisma: PrismaService) {}

  // RF-21 a RF-26 / RN-01 a RN-04 / RN-08 / RNF-11: transaccion atomica que
  // valida stock, calcula subtotales y total, y registra la salida de inventario.
  async create(dto: CreateVentaDto, usuarioId: number) {
    const clienteId = dto.clienteId ?? CLIENTE_CONSUMIDOR_FINAL_ID;

    const cliente = await this.prisma.cliente.findUnique({ where: { id: clienteId } });
    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return this.prisma.$transaction(async (tx) => {
      let total = 0;
      const lineas: {
        productoId: number;
        cantidad: number;
        precioUnitario: number;
        subtotal: number;
      }[] = [];

      for (const detalle of dto.detalles) {
        const producto = await tx.producto.findUnique({ where: { id: detalle.productoId } });
        if (!producto || !producto.activo) {
          throw new NotFoundException(`Producto ${detalle.productoId} no encontrado o inactivo`);
        }

        const stockActual = Number(producto.stockActual);
        if (detalle.cantidad > stockActual) {
          throw new BadRequestException(
            `Stock insuficiente para "${producto.nombre}": disponible ${stockActual}, solicitado ${detalle.cantidad}`,
          );
        }

        const precioUnitario = Number(producto.precioUnitario);
        const subtotal = detalle.cantidad * precioUnitario; // RN-01
        total += subtotal;

        lineas.push({
          productoId: producto.id,
          cantidad: detalle.cantidad,
          precioUnitario,
          subtotal,
        });
      }

      const venta = await tx.venta.create({
        data: {
          clienteId,
          usuarioId,
          total, // RN-02
        },
      });

      for (const linea of lineas) {
        await tx.detalleVenta.create({
          data: {
            ventaId: venta.id,
            productoId: linea.productoId,
            cantidad: linea.cantidad,
            precioUnitario: linea.precioUnitario,
            subtotal: linea.subtotal,
          },
        });

        await tx.producto.update({
          where: { id: linea.productoId },
          data: { stockActual: { decrement: linea.cantidad } },
        });

        // RF-19 / RN-08: salida de inventario automatica, vinculada a la venta.
        await tx.movimientoInventario.create({
          data: {
            productoId: linea.productoId,
            tipoMovimiento: TipoMovimiento.Salida,
            cantidad: linea.cantidad,
            usuarioId,
            ventaId: venta.id,
          },
        });
      }

      return tx.venta.findUnique({
        where: { id: venta.id },
        include: { detalles: true, cliente: true, usuario: { select: { id: true, nombreUsuario: true } } },
      });
    });
  }

  // RF-26: Administrador ve todas las ventas, Vendedor ve solo las propias.
  findAll(usuarioId: number, esAdministrador: boolean) {
    return this.prisma.venta.findMany({
      where: esAdministrador ? undefined : { usuarioId },
      include: { detalles: true, cliente: true, usuario: { select: { id: true, nombreUsuario: true } } },
      orderBy: { fecha: 'desc' },
    });
  }

  async findOne(id: number, usuarioId: number, esAdministrador: boolean) {
    const venta = await this.prisma.venta.findUnique({
      where: { id },
      include: { detalles: true, cliente: true, usuario: { select: { id: true, nombreUsuario: true } } },
    });
    if (!venta) {
      throw new NotFoundException('Venta no encontrada');
    }
    if (!esAdministrador && venta.usuarioId !== usuarioId) {
      throw new NotFoundException('Venta no encontrada');
    }
    return venta;
  }
}
