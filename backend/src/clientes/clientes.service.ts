import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';

export const CLIENTE_CONSUMIDOR_FINAL_ID = 1;

@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateClienteDto) {
    return this.prisma.cliente.create({ data: dto });
  }

  findAll() {
    return this.prisma.cliente.findMany({ orderBy: { nombre: 'asc' } });
  }

  async findOne(id: number) {
    const cliente = await this.prisma.cliente.findUnique({ where: { id } });
    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }
    return cliente;
  }

  // RN-05: el registro "Consumidor Final" no puede eliminarse ni modificarse.
  async update(id: number, dto: UpdateClienteDto) {
    await this.findOne(id);
    if (id === CLIENTE_CONSUMIDOR_FINAL_ID) {
      throw new BadRequestException('El cliente "Consumidor Final" no puede modificarse');
    }
    return this.prisma.cliente.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    if (id === CLIENTE_CONSUMIDOR_FINAL_ID) {
      throw new BadRequestException('El cliente "Consumidor Final" no puede eliminarse');
    }

    const ventasCount = await this.prisma.venta.count({ where: { clienteId: id } });
    if (ventasCount > 0) {
      throw new BadRequestException('No se puede eliminar un cliente con ventas registradas');
    }

    return this.prisma.cliente.delete({ where: { id } });
  }
}
