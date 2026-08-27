import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { usuariosApi } from '../api/usuarios';
import type { RolUsuario, Usuario } from '../types';

export function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [rol, setRol] = useState<RolUsuario>('Vendedor');
  const [error, setError] = useState<string | null>(null);

  const [filtroNombre, setFiltroNombre] = useState('');
  const [filtroRol, setFiltroRol] = useState<'Todos' | RolUsuario>('Todos');

  async function cargar() {
    setUsuarios(await usuariosApi.listar());
  }

  useEffect(() => {
    cargar();
  }, []);

  const usuariosFiltrados = useMemo(() => {
    const texto = filtroNombre.trim().toLowerCase();
    return usuarios.filter((u) => {
      if (texto && !u.nombreUsuario.toLowerCase().includes(texto)) return false;
      if (filtroRol !== 'Todos' && u.rol !== filtroRol) return false;
      return true;
    });
  }, [usuarios, filtroNombre, filtroRol]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await usuariosApi.crear({ nombreUsuario, contrasena, rol });
      setNombreUsuario('');
      setContrasena('');
      setRol('Vendedor');
      await cargar();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el usuario');
    }
  }

  return (
    <div>
      <h2>Usuarios</h2>

      <form className="panel-form" onSubmit={handleSubmit}>
        <input
          placeholder="Nombre de usuario"
          value={nombreUsuario}
          onChange={(e) => setNombreUsuario(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          minLength={6}
          required
        />
        <select value={rol} onChange={(e) => setRol(e.target.value as RolUsuario)}>
          <option value="Vendedor">Vendedor</option>
          <option value="Administrador">Administrador</option>
        </select>
        <button type="submit">Registrar usuario</button>
      </form>
      {error && <p className="error">{error}</p>}

      <div className="filtros">
        <input
          placeholder="Buscar por usuario..."
          value={filtroNombre}
          onChange={(e) => setFiltroNombre(e.target.value)}
        />
        <select value={filtroRol} onChange={(e) => setFiltroRol(e.target.value as typeof filtroRol)}>
          <option value="Todos">Todos los roles</option>
          <option value="Administrador">Administrador</option>
          <option value="Vendedor">Vendedor</option>
        </select>
        <span className="resultados">
          {usuariosFiltrados.length} de {usuarios.length} usuarios
        </span>
      </div>

      <table>
        <thead>
          <tr>
            <th>Usuario</th>
            <th>Rol</th>
          </tr>
        </thead>
        <tbody>
          {usuariosFiltrados.map((u) => (
            <tr key={u.id}>
              <td>{u.nombreUsuario}</td>
              <td>{u.rol}</td>
            </tr>
          ))}
          {usuariosFiltrados.length === 0 && (
            <tr>
              <td colSpan={2}>Ningún usuario coincide con el filtro.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
