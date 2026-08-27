// Catalogo real de "Mil Sabores Regionales", transcrito de INVENTARIO.pdf.
//
// El inventario del negocio tiene, para casi todos los items, un precio por libra
// Y un precio por kilo. El modelo Producto solo guarda un precioUnitario, asi que
// cada item del inventario se carga como dos productos (uno por presentacion) para
// no perder ninguno de los dos precios reales — decision confirmada con el cliente.
// Las "Gomitas" se venden por tarina (envase fijo, unidadVenta Unidad) o por kilo.
//
// Los dos items "MIX" de la seccion Gomitas del PDF no tienen nombre distintivo
// (ambos dicen solo "MIX"); se numeraron como "Variedad 1"/"Variedad 2" para poder
// distinguirlos en el sistema. Renombrarlos cuando se sepa que contiene cada mezcla.

import { UnidadVenta } from '../src/common/constants/enums';

export interface ProductoSeed {
  nombre: string;
  clasificacion: string;
  unidadVenta: UnidadVenta;
  precioUnitario: number;
}

function porLibraYKilo(
  clasificacion: string,
  items: [nombre: string, libra: number, kilo: number][],
): ProductoSeed[] {
  return items.flatMap(([nombre, libra, kilo]) => [
    { nombre: `${nombre} (Libra)`, clasificacion, unidadVenta: UnidadVenta.Peso, precioUnitario: libra },
    { nombre: `${nombre} (Kilo)`, clasificacion, unidadVenta: UnidadVenta.Peso, precioUnitario: kilo },
  ]);
}

const condimentos = porLibraYKilo('Condimentos', [
  ['Ablandador de Carnes', 3.0, 6.5],
  ['Ají Peruano', 1.0, 2.5],
  ['Ajinomoto', 1.5, 3.5],
  ['Ajo en Polvo', 1.5, 3.5],
  ['Canela Molida', 6.5, 13.5],
  ['Comino Molido', 2.5, 5.5],
  ['Cúrcuma', 3.0, 6.5],
  ['Finas Hierbas', 7.0, 14.5],
  ['Jengibre en Polvo', 3.0, 6.5],
  ['Laurel en Hojas', 4.5, 9.5],
  ['Maggi en Polvo', 1.3, 3.1],
  ['Orégano', 3.0, 5.5],
  ['Paprika Ahumada', 4.0, 8.5],
  ['Pimienta Molida', 2.7, 5.9],
  ['Sabora', 1.3, 3.1],
  ['Sal Finas Hierbas', 3.0, 6.5],
  ['Sazonador de Carne', 3.0, 6.5],
  ['Sazonador de Pescado', 2.5, 5.5],
  ['Sazonador de Pollo', 3.0, 6.5],
]);

const cereales = porLibraYKilo('Cereales', [
  ['Aros', 1.6, 3.5],
  ['Arroz Blanco', 1.6, 3.5],
  ['Arroz de Colores', 1.6, 3.5],
  ['Trigo', 1.6, 3.5],
  ['Chocapic', 1.5, 3.5],
  ['Granola', 1.6, 3.5],
  ['Mafalda', 1.6, 3.5],
]);

const frutosSecos = porLibraYKilo('Frutos Secos', [
  ['Almendra', 6.0, 12.0],
  ['Arándano', 5.0, 10.0],
  ['Ciruela', 3.0, 7.5],
  ['Maní', 1.8, 4.4],
  ['Mix de Frutos Secos', 5.0, 11.0],
  ['Nueces', 5.0, 11.0],
  ['Pasas', 2.0, 4.5],
  ['Chocopasa', 7.0, 14.5],
  ['Pistacho', 9.0, 19.0],
]);

const gomitas = [
  'Paletas',
  'Animal Palet',
  'Corazones de Colores',
  'Corazones Rojos',
  'Culebras',
  'Delfines',
  'Dinosaurios',
  'Maracuyá',
  'Masmelow Blanco',
  'Masmelow Negro',
  'Mini Osos',
  'Mix de Gomitas (Variedad 1)',
  'Mix de Gomitas (Variedad 2)',
  'Moras',
  'Piña',
  'Plátano',
  'Rosas',
  'Sandía',
].flatMap((nombre) => [
  { nombre: `${nombre} (Tarina)`, clasificacion: 'Gomitas', unidadVenta: UnidadVenta.Unidad, precioUnitario: 3.5 },
  { nombre: `${nombre} (Kilo)`, clasificacion: 'Gomitas', unidadVenta: UnidadVenta.Peso, precioUnitario: 4.5 },
]);

const frituras = porLibraYKilo('Frituras', [
  ['Chifles Largos', 1.8, 3.6],
  ['Chifles Redondos', 1.8, 3.6],
  ['Chifles Redondos Picantes', 1.8, 3.6],
  ['Chifle de Dulce', 2.0, 4.0],
  ['Papa Redonda', 2.0, 4.0],
  ['Papa de Orégano', 2.0, 4.0],
  ['Papa Palillo', 1.5, 3.0],
  ['Habas con Cáscara Suave', 3.0, 6.0],
  ['Habas con Cáscara Dura', 3.0, 6.0],
  ['Habas', 3.0, 5.5],
  ['Maní de Dulce', 2.5, 4.5],
  ['Maní Frito', 1.8, 3.5],
  ['Mix de Tocineta', 2.5, 4.5],
  ['Cuero', 8.0, 15.0],
  ['Garbanzo', 2.5, 4.5],
  ['Tostado', 1.6, 3.5],
  ['Pepas de Zambo', 5.0, 10.0],
  ['Pepas de Zambo Tostada', 6.0, 12.0],
  ['Tostado de Dulce', 2.0, 4.4],
  ['Chulpi', 1.7, 3.75],
]);

const otros = porLibraYKilo('Otros', [
  ['Flor de Jamaica', 3.0, 4.4],
  ['Gelatina sin Sabor', 5.0, 11.5],
  ['Linaza', 1.5, 3.3],
  ['Chía', 2.5, 4.5],
  ['Grageas', 2.0, 4.0],
]);

export const PRODUCTOS_CATALOGO: ProductoSeed[] = [
  ...condimentos,
  ...cereales,
  ...frutosSecos,
  ...gomitas,
  ...frituras,
  ...otros,
];
