import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import logo from '../assets/logo.jpg';

export function Layout() {
  const { usuario, logout } = useAuth();
  const esAdministrador = usuario?.rol === 'Administrador';
  const [menuAbierto, setMenuAbierto] = useState(false);

  const enlaces = (
    <nav>
      <NavLink to="/app" end onClick={() => setMenuAbierto(false)}>
        Ventas
      </NavLink>
      <NavLink to="/app/productos" onClick={() => setMenuAbierto(false)}>
        Productos
      </NavLink>
      <NavLink to="/app/clientes" onClick={() => setMenuAbierto(false)}>
        Clientes
      </NavLink>
      <NavLink to="/app/inventario" onClick={() => setMenuAbierto(false)}>
        Inventario
      </NavLink>
      {esAdministrador && (
        <NavLink to="/app/reportes" onClick={() => setMenuAbierto(false)}>
          Reportes
        </NavLink>
      )}
      {esAdministrador && (
        <NavLink to="/app/usuarios" onClick={() => setMenuAbierto(false)}>
          Usuarios
        </NavLink>
      )}
    </nav>
  );

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand">
          <img src={logo} alt="Mil Sabores Regionales" />
          <span>Mil Sabores Regionales</span>
        </div>
        <button
          className="menu-toggle"
          onClick={() => setMenuAbierto(true)}
          aria-label="Abrir menu"
          aria-expanded={menuAbierto}
        >
          ☰
        </button>
      </div>

      <div className={`sidebar-scrim ${menuAbierto ? 'open' : ''}`} onClick={() => setMenuAbierto(false)} />

      <aside className={`sidebar ${menuAbierto ? 'open' : ''}`}>
        <div className="brand">
          <img src={logo} alt="Mil Sabores Regionales" />
          <span>Mil Sabores Regionales</span>
          <button className="sidebar-close" onClick={() => setMenuAbierto(false)} aria-label="Cerrar menu">
            ✕
          </button>
        </div>
        {enlaces}
        <div className="usuario-info">
          <p>
            {usuario?.nombreUsuario} <span className="rol-badge">{usuario?.rol}</span>
          </p>
          <button onClick={logout}>Cerrar sesion</button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
