import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { inventarioApi } from '../api/inventario';
import { productosApi } from '../api/productos';
import type { Producto } from '../types';
import type { StockProducto } from '../api/inventario';

export function InventarioPage() {
  const { usuario } = useAuth();
  const esAdministrador = usuario?.rol === 'Administrador';
  const [stock, setStock] = useState<StockProducto[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [productoId, setProductoId] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const [filtroNombre, setFiltroNombre] = useState('');
  const [filtroClasificacion, setFiltroClasificacion] = useState('');

  async function cargar() {
    setStock(await inventarioApi.stockActual());
  }

  useEffect(() => {
    cargar();
    if (esAdministrador) {
      productosApi.listar().then((lista) => setProductos(lista.filter((p) => p.activo)));
    }
  }, [esAdministrador]);

  const clasificaciones = useMemo(
    () => [...new Set(stock.map((s) => s.clasificacion))].sort((a, b) => a.localeCompare(b)),
    [stock],
  );

  function coincide(nombre: string, clasificacion: string) {
    const texto = filtroNombre.trim().toLowerCase();
    if (texto && !nombre.toLowerCase().includes(texto)) return false;
    if (filtroClasificacion && clasificacion !== filtroClasificacion) return false;
    return true;
  }

  const stockFiltrado = useMemo(
    () => stock.filter((s) => coincide(s.nombre, s.clasificacion)),
    [stock, filtroNombre, filtroClasificacion],
  );

  const productosFiltrados = useMemo(
    () => productos.filter((p) => coincide(p.nombre, p.clasificacion)),
    [productos, filtroNombre, filtroClasificacion],
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMensaje(null);
    try {
      await inventarioApi.registrarEntrada(Number(productoId), Number(cantidad));
      setMensaje('Entrada registrada correctamente');
      setProductoId('');
      setCantidad('');
      await cargar();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la entrada');
    }
  }

  return (
    <div>
      <h2>Inventario</h2>

      {esAdministrador && (
        <form className="panel-form" onSubmit={handleSubmit}>
          <select value={productoId} onChange={(e) => setProductoId(e.target.value)} required>
            <option value="" disabled>
              Seleccionar producto
            </option>
            {productosFiltrados.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.001"
            min="0"
            placeholder="Cantidad"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            required
          />
          <button type="submit">Registrar entrada</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      {mensaje && <p className="ok">{mensaje}</p>}

      <div className="filtros">
        <input
          placeholder="Buscar por nombre..."
          value={filtroNombre}
          onChange={(e) => setFiltroNombre(e.target.value)}
        />
        <select value={filtroClasificacion} onChange={(e) => setFiltroClasificacion(e.target.value)}>
          <option value="">Todas las categorías</option>
          {clasificaciones.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <span className="resultados">
          {stockFiltrado.length} de {stock.length} productos
        </span>
      </div>

      <table>
        <thead>
          <tr>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Unidad</th>
            <th>Stock actual</th>
          </tr>
        </thead>
        <tbody>
          {stockFiltrado.map((s) => (
            <tr key={s.id}>
              <td>{s.nombre}</td>
              <td>{s.clasificacion}</td>
              <td>{s.unidadVenta}</td>
              <td>{s.stockActual}</td>
            </tr>
          ))}
          {stockFiltrado.length === 0 && (
            <tr>
              <td colSpan={4}>Ningún producto coincide con el filtro.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
