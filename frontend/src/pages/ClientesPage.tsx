import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { clientesApi } from '../api/clientes';
import type { Cliente } from '../types';

const CONSUMIDOR_FINAL_ID = 1;

export function ClientesPage() {
  const { usuario } = useAuth();
  const esAdministrador = usuario?.rol === 'Administrador';
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [nombre, setNombre] = useState('');
  const [contacto, setContacto] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState('');

  async function cargar() {
    setClientes(await clientesApi.listar());
  }

  useEffect(() => {
    cargar();
  }, []);

  const clientesFiltrados = useMemo(() => {
    const texto = filtro.trim().toLowerCase();
    if (!texto) return clientes;
    return clientes.filter(
      (c) => c.nombre.toLowerCase().includes(texto) || (c.contacto ?? '').toLowerCase().includes(texto),
    );
  }, [clientes, filtro]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await clientesApi.crear({ nombre, contacto: contacto || undefined });
      setNombre('');
      setContacto('');
      await cargar();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el cliente');
    }
  }

  async function handleEliminar(id: number) {
    try {
      await clientesApi.eliminar(id);
      await cargar();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo eliminar el cliente');
    }
  }

  return (
    <div>
      <h2>Clientes</h2>

      <form className="panel-form" onSubmit={handleSubmit}>
        <input placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        <input
          placeholder="Contacto (opcional)"
          value={contacto}
          onChange={(e) => setContacto(e.target.value)}
        />
        <button type="submit">Registrar cliente</button>
      </form>
      {error && <p className="error">{error}</p>}

      <div className="filtros">
        <input
          placeholder="Buscar por nombre o contacto..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />
        <span className="resultados">
          {clientesFiltrados.length} de {clientes.length} clientes
        </span>
      </div>

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Contacto</th>
            {esAdministrador && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {clientesFiltrados.map((c) => (
            <tr key={c.id}>
              <td>{c.nombre}</td>
              <td>{c.contacto ?? '—'}</td>
              {esAdministrador && (
                <td>{c.id !== CONSUMIDOR_FINAL_ID && <button onClick={() => handleEliminar(c.id)}>Eliminar</button>}</td>
              )}
            </tr>
          ))}
          {clientesFiltrados.length === 0 && (
            <tr>
              <td colSpan={esAdministrador ? 3 : 2}>Ningún cliente coincide con el filtro.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
