import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { productosApi } from '../api/productos';
import type { Producto, UnidadVenta } from '../types';

const vacio = { nombre: '', descripcion: '', clasificacion: '', unidadVenta: 'Unidad' as UnidadVenta, precioUnitario: '' };

export function ProductosPage() {
  const { usuario } = useAuth();
  const esAdministrador = usuario?.rol === 'Administrador';
  const [productos, setProductos] = useState<Producto[]>([]);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const [filtroNombre, setFiltroNombre] = useState('');
  const [filtroClasificacion, setFiltroClasificacion] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | 'Activo' | 'Inactivo'>('Todos');

  async function cargar() {
    setProductos(await productosApi.listar());
  }

  useEffect(() => {
    cargar();
  }, []);

  const clasificaciones = useMemo(
    () => [...new Set(productos.map((p) => p.clasificacion))].sort((a, b) => a.localeCompare(b)),
    [productos],
  );

  const productosFiltrados = useMemo(() => {
    const texto = filtroNombre.trim().toLowerCase();
    return productos.filter((p) => {
      if (texto && !p.nombre.toLowerCase().includes(texto)) return false;
      if (filtroClasificacion && p.clasificacion !== filtroClasificacion) return false;
      if (filtroEstado === 'Activo' && !p.activo) return false;
      if (filtroEstado === 'Inactivo' && p.activo) return false;
      return true;
    });
  }, [productos, filtroNombre, filtroClasificacion, filtroEstado]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setAviso(null);
    try {
      await productosApi.crear({
        nombre: form.nombre,
        descripcion: form.descripcion || undefined,
        clasificacion: form.clasificacion,
        unidadVenta: form.unidadVenta,
        precioUnitario: Number(form.precioUnitario),
      });
      setForm(vacio);
      setAviso(`Producto "${form.nombre}" registrado correctamente.`);
      await cargar();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el producto');
    }
  }

  async function handleEliminar(p: Producto) {
    setError(null);
    setAviso(null);
    try {
      const resultado = await productosApi.eliminar(p.id);
      if (resultado.accion === 'desactivado') {
        setAviso(
          `"${p.nombre}" quedó INACTIVO (no se eliminó): ya tiene ventas o movimientos de inventario registrados, así que se desactiva para no perder ese historial. Podés reactivarlo cuando quieras con el botón "Reactivar".`,
        );
      } else {
        setAviso(`"${p.nombre}" se ELIMINÓ por completo: nunca tuvo ventas ni movimientos asociados, así que no había historial que conservar.`);
      }
      await cargar();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo eliminar el producto');
    }
  }

  async function handleReactivar(p: Producto) {
    setError(null);
    setAviso(null);
    try {
      await productosApi.reactivar(p.id);
      setAviso(`"${p.nombre}" quedó ACTIVO de nuevo — ya aparece disponible para vender.`);
      await cargar();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo reactivar el producto');
    }
  }

  return (
    <div>
      <h2>Productos</h2>

      {esAdministrador && (
        <form className="panel-form" onSubmit={handleSubmit}>
          <input
            placeholder="Nombre"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            required
          />
          <input
            placeholder="Clasificacion"
            value={form.clasificacion}
            onChange={(e) => setForm({ ...form, clasificacion: e.target.value })}
            required
          />
          <select
            value={form.unidadVenta}
            onChange={(e) => setForm({ ...form, unidadVenta: e.target.value as UnidadVenta })}
          >
            <option value="Unidad">Unidad</option>
            <option value="Peso">Peso</option>
          </select>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Precio"
            value={form.precioUnitario}
            onChange={(e) => setForm({ ...form, precioUnitario: e.target.value })}
            required
          />
          <input
            placeholder="Descripcion (opcional)"
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          />
          <button type="submit">Registrar producto</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      {aviso && <p className="ok">{aviso}</p>}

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
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value as typeof filtroEstado)}>
          <option value="Todos">Todos los estados</option>
          <option value="Activo">Solo activos</option>
          <option value="Inactivo">Solo inactivos</option>
        </select>
        <span className="resultados">
          {productosFiltrados.length} de {productos.length} productos
        </span>
      </div>

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Clasificacion</th>
            <th>Unidad</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Estado</th>
            {esAdministrador && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {productosFiltrados.map((p) => (
            <tr key={p.id}>
              <td>{p.nombre}</td>
              <td>{p.clasificacion}</td>
              <td>{p.unidadVenta}</td>
              <td>{p.precioUnitario}</td>
              <td>{p.stockActual}</td>
              <td>{p.activo ? 'Activo' : 'Inactivo'}</td>
              {esAdministrador && (
                <td>
                  {p.activo ? (
                    <button onClick={() => handleEliminar(p)}>Eliminar</button>
                  ) : (
                    <button className="btn-ok" onClick={() => handleReactivar(p)}>
                      Reactivar
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
          {productosFiltrados.length === 0 && (
            <tr>
              <td colSpan={esAdministrador ? 7 : 6}>Ningún producto coincide con el filtro.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
