import { useEffect, useState } from 'react';
import { reportesApi } from '../api/reportes';
import type { Cliente, Venta } from '../types';
import type { StockProducto } from '../api/inventario';

type Tab = 'ventas' | 'inventario' | 'clientes';

export function ReportesPage() {
  const [tab, setTab] = useState<Tab>('ventas');
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [inventario, setInventario] = useState<StockProducto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  async function cargarVentas() {
    setVentas(await reportesApi.ventas(desde, hasta));
  }

  useEffect(() => {
    if (tab === 'ventas') cargarVentas();
    if (tab === 'inventario') reportesApi.inventario().then(setInventario);
    if (tab === 'clientes') reportesApi.clientes().then(setClientes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  return (
    <div>
      <h2>Reportes</h2>
      <nav className="tabs">
        <button className={tab === 'ventas' ? 'active' : ''} onClick={() => setTab('ventas')}>
          Ventas
        </button>
        <button className={tab === 'inventario' ? 'active' : ''} onClick={() => setTab('inventario')}>
          Inventario
        </button>
        <button className={tab === 'clientes' ? 'active' : ''} onClick={() => setTab('clientes')}>
          Clientes
        </button>
      </nav>

      {tab === 'ventas' && (
        <div>
          <div className="panel-form">
            <label>
              Desde
              <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
            </label>
            <label>
              Hasta
              <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
            </label>
            <button onClick={cargarVentas}>Filtrar</button>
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
              {ventas.map((v) => (
                <tr key={v.id}>
                  <td>{v.id}</td>
                  <td>{new Date(v.fecha).toLocaleString()}</td>
                  <td>{v.cliente.nombre}</td>
                  <td>{v.usuario.nombreUsuario}</td>
                  <td>{v.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'inventario' && (
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Unidad</th>
              <th>Stock actual</th>
            </tr>
          </thead>
          <tbody>
            {inventario.map((s) => (
              <tr key={s.id}>
                <td>{s.nombre}</td>
                <td>{s.unidadVenta}</td>
                <td>{s.stockActual}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'clientes' && (
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Contacto</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td>{c.nombre}</td>
                <td>{c.contacto ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
