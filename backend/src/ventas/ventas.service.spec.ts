import { BadRequestException, NotFoundException } from '@nestjs/common';
import { VentasService } from './ventas.service';
import { PrismaService } from '../prisma/prisma.service';

function buildPrismaMock(producto: { id: number; nombre: string; activo: boolean; precioUnitario: number; stockActual: number }) {
  const tx = {
    producto: {
      findUnique: jest.fn().mockResolvedValue(producto),
      update: jest.fn().mockResolvedValue(producto),
    },
    venta: {
      create: jest.fn().mockResolvedValue({ id: 1 }),
      findUnique: jest.fn().mockResolvedValue({ id: 1 }),
    },
    detalleVenta: {
      create: jest.fn().mockResolvedValue({}),
    },
    movimientoInventario: {
      create: jest.fn().mockResolvedValue({}),
    },
  };

  const prisma = {
    cliente: { findUnique: jest.fn().mockResolvedValue({ id: 1, nombre: 'Consumidor Final' }) },
    $transaction: jest.fn((callback: (tx: typeof tx) => Promise<unknown>) => callback(tx)),
  } as unknown as PrismaService;

  return { prisma, tx };
}

describe('VentasService', () => {
  // RN-01 / RN-02: subtotal = cantidad * precioUnitario del producto; total = suma de subtotales.
  it('calcula subtotal y total a partir del precio actual del producto', async () => {
    const { prisma, tx } = buildPrismaMock({
      id: 1,
      nombre: 'Mani Salado',
      activo: true,
      precioUnitario: 5.5,
      stockActual: 10,
    });
    const service = new VentasService(prisma);

    await service.create({ clienteId: 1, detalles: [{ productoId: 1, cantidad: 2 }] }, 99);

    expect(tx.venta.create).toHaveBeenCalledWith({
      data: { clienteId: 1, usuarioId: 99, total: 11 },
    });
    expect(tx.detalleVenta.create).toHaveBeenCalledWith({
      data: { ventaId: 1, productoId: 1, cantidad: 2, precioUnitario: 5.5, subtotal: 11 },
    });
  });

  // RN-03 / RF-20: no se puede confirmar una venta si el producto no tiene stock suficiente.
  it('rechaza la venta si la cantidad solicitada supera el stock disponible', async () => {
    const { prisma, tx } = buildPrismaMock({
      id: 1,
      nombre: 'Mani Salado',
      activo: true,
      precioUnitario: 5.5,
      stockActual: 1,
    });
    const service = new VentasService(prisma);

    await expect(
      service.create({ clienteId: 1, detalles: [{ productoId: 1, cantidad: 5 }] }, 99),
    ).rejects.toThrow(BadRequestException);

    expect(tx.venta.create).not.toHaveBeenCalled();
  });

  it('rechaza la venta si el producto no existe o esta inactivo', async () => {
    const { prisma } = buildPrismaMock({
      id: 1,
      nombre: 'Mani Salado',
      activo: false,
      precioUnitario: 5.5,
      stockActual: 10,
    });
    const service = new VentasService(prisma);

    await expect(
      service.create({ clienteId: 1, detalles: [{ productoId: 1, cantidad: 1 }] }, 99),
    ).rejects.toThrow(NotFoundException);
  });
});
