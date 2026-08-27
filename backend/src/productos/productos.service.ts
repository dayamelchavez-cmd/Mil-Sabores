import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';

@Injectable()
export class ProductosService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateProductoDto) {
    return this.prisma.producto.create({
      data: {
        nombre: dto.nombre,
        descripcion: dto.descripcion,
        clasificacion: dto.clasificacion,
        unidadVenta: dto.unidadVenta,
        precioUnitario: dto.precioUnitario,
      },
    });
  }

  findAll(soloActivos = false) {
    return this.prisma.producto.findMany({
      where: soloActivos ? { activo: true } : undefined,
      orderBy: { nombre: 'asc' },
    });
  }

  async findOne(id: number) {
    const producto = await this.prisma.producto.findUnique({ where: { id } });
    if (!producto) {
      throw new NotFoundException('Producto no encontrado');
    }
    return producto;
  }

  async update(id: number, dto: UpdateProductoDto) {
    await this.findOne(id);
    return this.prisma.producto.update({
      where: { id },
      data: dto,
    });
  }

  // RN-06: un producto con ventas o movimientos asociados no se elimina, se desactiva.
  // Se informa cual de las dos paso para que la interfaz pueda mostrar un aviso claro.
  async remove(id: number) {
    await this.findOne(id);

    const [ventasCount, movimientosCount] = await Promise.all([
      this.prisma.detalleVenta.count({ where: { productoId: id } }),
      this.prisma.movimientoInventario.count({ where: { productoId: id } }),
    ]);

    if (ventasCount > 0 || movimientosCount > 0) {
      const producto = await this.prisma.producto.update({ where: { id }, data: { activo: false } });
      return { accion: 'desactivado' as const, producto };
    }

    const producto = await this.prisma.producto.delete({ where: { id } });
    return { accion: 'eliminado' as const, producto };
  }

  async reactivar(id: number) {
    const producto = await this.findOne(id);
    if (producto.activo) {
      throw new BadRequestException('El producto ya esta activo');
    }
    return this.prisma.producto.update({ where: { id }, data: { activo: true } });
  }
}
