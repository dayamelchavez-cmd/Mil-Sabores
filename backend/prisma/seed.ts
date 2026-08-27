import 'dotenv/config';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { PrismaMssql } from '@prisma/adapter-mssql';
import { PrismaClient } from '../generated/prisma/client';
import { RolUsuario } from '../src/common/constants/enums';
import { PRODUCTOS_CATALOGO } from './productos-catalogo';

const adapter = new PrismaMssql(process.env.DATABASE_URL as string);
const prisma = new PrismaClient({ adapter });
const SALT_ROUNDS = 10;

async function main() {
  const consumidorFinal = await prisma.cliente.findFirst({ where: { nombre: 'Consumidor Final' } });
  if (!consumidorFinal) {
    const creado = await prisma.cliente.create({
      data: { nombre: 'Consumidor Final', contacto: null },
    });
    if (creado.id !== 1) {
      console.warn(
        `Advertencia: "Consumidor Final" se creo con id=${creado.id} en vez de 1. ` +
          'Esto ocurre si ya existian clientes antes de correr el seed en una base de datos limpia.',
      );
    }
    console.log('Cliente "Consumidor Final" creado.');
  } else {
    console.log('Cliente "Consumidor Final" ya existia, no se duplico.');
  }

  const adminExistente = await prisma.usuario.findUnique({ where: { nombreUsuario: 'admin' } });
  if (!adminExistente) {
    const contrasenaGenerada = randomBytes(9).toString('base64url');
    const contrasenaHash = await bcrypt.hash(contrasenaGenerada, SALT_ROUNDS);

    await prisma.usuario.create({
      data: {
        nombreUsuario: 'admin',
        contrasenaHash,
        rol: RolUsuario.Administrador,
      },
    });

    console.log('Usuario Administrador inicial creado:');
    console.log('  nombreUsuario: admin');
    console.log(`  contrasena:    ${contrasenaGenerada}`);
    console.log('  (guardala ahora, no se volvera a mostrar; cambiala tras el primer login)');
  } else {
    console.log('Usuario "admin" ya existia, no se duplico.');
  }

  // Catalogo real del negocio (INVENTARIO.pdf). Idempotente: solo crea lo que falte,
  // nunca pisa precio/stock de un producto que ya existe (para no perder ediciones
  // hechas desde la app).
  let creados = 0;
  for (const item of PRODUCTOS_CATALOGO) {
    const existente = await prisma.producto.findFirst({ where: { nombre: item.nombre } });
    if (!existente) {
      await prisma.producto.create({
        data: {
          nombre: item.nombre,
          clasificacion: item.clasificacion,
          unidadVenta: item.unidadVenta,
          precioUnitario: item.precioUnitario,
        },
      });
      creados++;
    }
  }
  console.log(
    creados > 0
      ? `Catalogo: ${creados} producto(s) nuevo(s) del inventario real creados (stockActual=0, cargar entradas reales desde Inventario).`
      : 'Catalogo: el inventario real ya estaba cargado, no se duplico nada.',
  );

  // Los 3 productos de prueba creados durante el desarrollo (Mani Salado, Turron,
  // papas) ya tienen ventas/movimientos asociados — RN-06: no se eliminan, se
  // desactivan para no perder trazabilidad, y para que no aparezcan mezclados con
  // el catalogo real al vender.
  const nombresPrueba = ['Mani Salado', 'Turron', 'papas'];
  const desactivados = await prisma.producto.updateMany({
    where: { nombre: { in: nombresPrueba }, activo: true },
    data: { activo: false },
  });
  if (desactivados.count > 0) {
    console.log(`Productos de prueba desactivados (RN-06): ${desactivados.count}.`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
