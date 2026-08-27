import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { productosApi } from '../api/productos';
import { clientesApi } from '../api/clientes';
import { ventasApi } from '../api/ventas';
import type { DetalleVentaInput } from '../api/ventas';
import type { Cliente, Producto, Venta } from '../types';

const CONSUMIDOR_FINAL_ID = 1;

interface LineaForm {
  productoId: string;
  cantidad: string;
}

export function VentasPage() {
  const { usuario } = useAuth();
  const esAdministrador = usuario?.rol === 'Administrador';

  const [productos, setProductos] = useState<Producto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [clienteId, setClienteId] = useState(String(CONSUMIDOR_FINAL_ID));
  const [lineas, setLineas] = useState<LineaForm[]>([{ productoId: '', cantidad: '' }]);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroDesde, setFiltroDesde] = useState('');
  const [filtroHasta, setFiltroHasta] = useState('');

  async function cargar() {
    const [prods, clis, vts] = await Promise.all([
      productosApi.listar(),
      clientesApi.listar(),
      ventasApi.listar(),
    ]);
    setProductos(prods.filter((p) => p.activo));
    setClientes(clis);
    setVentas(vts);
  }

  useEffect(() => {
    cargar();
  }, []);

  const ventasFiltradas = useMemo(() => {
    const texto = filtroTexto.trim().toLowerCase();
    const desde = filtroDesde ? new Date(`${filtroDesde}T00:00:00`) : null;
    const hasta = filtroHasta ? new Date(`${filtroHasta}T23:59:59`) : null;
    return ventas.filter((v) => {
      if (texto && !v.cliente.nombre.toLowerCase().includes(texto) && !v.usuario.nombreUsuario.toLowerCase().includes(texto)) {
        return false;
      }
      const fecha = new Date(v.fecha);
      if (desde && fecha < desde) return false;
      if (hasta && fecha > hasta) return false;
      return true;
    });
  }, [ventas, filtroTexto, filtroDesde, filtroHasta]);

  function actualizarLinea(index: number, campo: keyof LineaForm, valor: string) {
    setLineas((prev) => prev.map((l, i) => (i === index ? { ...l, [campo]: valor } : l)));
  }

  function agregarLinea() {
    setLineas((prev) => [...prev, { productoId: '', cantidad: '' }]);
  }

  function quitarLinea(index: number) {
    setLineas((prev) => prev.filter((_, i) => i !== index));
  }

  function calcularTotal() {
    return lineas.reduce((acc, l) => {
      const producto = productos.find((p) => p.id === Number(l.productoId));
      if (!producto || !l.cantidad) return acc;
      return acc + Number(l.cantidad) * Number(producto.precioUnitario);
    }, 0);
  }

  async function handleSubmit() {
    setError(null);
    setMensaje(null);

    const detalles: DetalleVentaInput[] = lineas
      .filter((l) => l.productoId && l.cantidad)
      .map((l) => ({ productoId: Number(l.productoId), cantidad: Number(l.cantidad) }));

    if (detalles.length === 0) {
      setError('Agrega al menos un producto a la venta');
      return;
    }

    try {
      const venta = await ventasApi.crear({ clienteId: Number(clienteId), detalles });
      setMensaje(`Venta #${venta.id} registrada — total ${venta.total}`);
      setLineas([{ productoId: '', cantidad: '' }]);
      setClienteId(String(CONSUMIDOR_FINAL_ID));
      await cargar();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la venta');
    }
  }

  return (
    <div>
      <h2>Registrar venta</h2>

      <div className="panel-form venta-form">
        <label>
          Cliente
          <select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>

        {lineas.map((linea, index) => (
          <div className="venta-linea" key={index}>
            <select
              value={linea.productoId}
              onChange={(e) => actualizarLinea(index, 'productoId', e.target.value)}
            >
              <option value="" disabled>
                Producto
              </option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} ({p.unidadVenta}, stock {p.stockActual})
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.001"
              min="0"
              placeholder="Cantidad"
              value={linea.cantidad}
              onChange={(e) => actualizarLinea(index, 'cantidad', e.target.value)}
            />
            {lineas.length > 1 && <button onClick={() => quitarLinea(index)}>Quitar</button>}
          </div>
        ))}

        <button onClick={agregarLinea}>+ Agregar producto</button>

        <p className="total">Total: {calcularTotal().toFixed(2)}</p>

        {error && <p className="error">{error}</p>}
        {mensaje && <p className="ok">{mensaje}</p>}

        <button className="primary" onClick={handleSubmit}>
          Confirmar venta
        </button>
      </div>

      <h2>{esAdministrador ? 'Todas las ventas' : 'Mis ventas'}</h2>

      <div className="filtros">
        <input
          placeholder="Buscar por cliente o vendedor..."
          value={filtroTexto}
          onChange={(e) => setFiltroTexto(e.target.value)}
        />
        <label>
          Desde
          <input type="date" value={filtroDesde} onChange={(e) => setFiltroDesde(e.target.value)} />
        </label>
        <label>
          Hasta
          <input type="date" value={filtroHasta} onChange={(e) => setFiltroHasta(e.target.value)} />
        </label>
        <span className="resultados">
          {ventasFiltradas.length} de {ventas.length} ventas
        </span>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Fecha</th>
            <th>Cliente</th>
            <th>Vendedor</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {ventasFiltradas.map((v) => (
            <tr key={v.id}>
              <td>{v.id}</td>
              <td>{new Date(v.fecha).toLocaleString()}</td>
              <td>{v.cliente.nombre}</td>
              <td>{v.usuario.nombreUsuario}</td>
              <td>{v.total}</td>
            </tr>
          ))}
          {ventasFiltradas.length === 0 && (
            <tr>
              <td colSpan={5}>Ninguna venta coincide con el filtro.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
