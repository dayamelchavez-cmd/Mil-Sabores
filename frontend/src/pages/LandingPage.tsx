import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import logo from '../assets/logo.jpg';

const WHATSAPP_NUMERO = '593980009675';
const WHATSAPP_MENSAJE = encodeURIComponent('Hola, quisiera consultar sobre sus productos.');
const TELEFONO_VISIBLE = '+593 98 000 9675';
const DIRECCION = 'QFJH+23H, Quito 170130';
const MAPS_EMBED_SRC = `https://www.google.com/maps?q=${encodeURIComponent(DIRECCION)}&output=embed`;
const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DIRECCION)}`;

const CATEGORIAS = [
  {
    icono: '🌶️',
    nombre: 'Condimentos',
    ejemplos: ['Comino Molido', 'Canela Molida', 'Orégano', 'Paprika Ahumada', 'Sazonador de Pollo'],
  },
  {
    icono: '🌾',
    nombre: 'Cereales',
    ejemplos: ['Arroz de Colores', 'Aros', 'Chocapic', 'Mafalda'],
  },
  {
    icono: '🥜',
    nombre: 'Frutos Secos',
    ejemplos: ['Almendra', 'Nueces', 'Pistacho', 'Mix de Frutos Secos'],
  },
  {
    icono: '🍬',
    nombre: 'Gomitas',
    ejemplos: ['Ositos', 'Corazones de Colores', 'Dinosaurios', 'Paletas'],
  },
  {
    icono: '🍟',
    nombre: 'Frituras',
    ejemplos: ['Chifles', 'Habas', 'Papa de Orégano', 'Cuero', 'Tostado'],
  },
  {
    icono: '🌿',
    nombre: 'Otros',
    ejemplos: ['Flor de Jamaica', 'Chía', 'Linaza', 'Gelatina sin Sabor'],
  },
];

export function LandingPage() {
  const { usuario } = useAuth();

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="brand">
          <img src={logo} alt="Mil Sabores Regionales" />
          <span>Mil Sabores Regionales</span>
        </div>
        <div className="landing-cta">
          {usuario ? (
            <Link to="/app">
              <button>Ir al sistema</button>
            </Link>
          ) : (
            <Link to="/login">
              <button className="ghost">Iniciar sesión</button>
            </Link>
          )}
        </div>
      </header>

      <section className="hero">
        <div>
          <span className="hero-eyebrow">Quito · Ecuador</span>
          <h1>
            Condimentos, frutos secos y frituras <em>100% artesanales</em>
          </h1>
          <p className="hero-lede">
            Desde nuestro local en Quito preparamos y despachamos condimentos, cereales, frutos secos, gomitas y
            frituras al peso — la sazón de siempre, directo para tu cocina o tu negocio.
          </p>
          <div className="hero-actions">
            <a href="#productos">
              <button className="lg">Ver productos</button>
            </a>
            <a
              className="whatsapp"
              href={`https://wa.me/${WHATSAPP_NUMERO}?text=${WHATSAPP_MENSAJE}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              💬 Escribinos por WhatsApp
            </a>
          </div>
        </div>
        <div className="hero-figure">
          <img src={logo} alt="Logo de Mil Sabores Regionales" />
        </div>
      </section>

      <section aria-label="En numeros">
        <div className="franja">
          <div>
            <strong>+150</strong>
            <span>presentaciones en catálogo</span>
          </div>
          <div>
            <strong>6</strong>
            <span>categorías de productos</span>
          </div>
          <div>
            <strong>Libra o kilo</strong>
            <span>vos elegís la cantidad</span>
          </div>
          <div>
            <strong>Mar – Dom</strong>
            <span>abierto casi toda la semana</span>
          </div>
        </div>
      </section>

      <section id="productos">
        <div className="section-head">
          <span className="section-eyebrow">Catálogo</span>
          <h2>Lo que vas a encontrar</h2>
          <p>Una muestra de cada categoría — el detalle completo y los precios se manejan en el local.</p>
        </div>
        <div className="categorias">
          {CATEGORIAS.map((cat) => (
            <div className="categoria-card" key={cat.nombre}>
              <div className="categoria-icon">{cat.icono}</div>
              <h3>{cat.nombre}</h3>
              <ul>
                {cat.ejemplos.map((ej) => (
                  <li key={ej}>{ej}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="about-grid">
        <img src={logo} alt="Mil Sabores Regionales" />
        <div>
          <span className="section-eyebrow">Quiénes somos</span>
          <h2>Sabores regionales, preparados a mano</h2>
          <p>
            Somos una microempresa quiteña dedicada a la comercialización de condimentos, frutos secos y frituras
            artesanales. Seleccionamos cada producto pensando en la cocina de todos los días: mezclas para sazonar,
            snacks para compartir y ese sabor de mercado que no se consigue empacado en cualquier lado.
          </p>
          <p>Atención directa, al peso, en la cantidad que necesites — de una libra para la casa hasta pedidos por kilo.</p>
        </div>
      </section>

      <section className="contacto" id="contacto">
        <div className="section-head">
          <span className="section-eyebrow">Visitanos</span>
          <h2>Encontranos y hacé tu pedido</h2>
          <p>Atención de martes a domingo. Los lunes descansamos.</p>
        </div>
        <div className="contacto-grid">
          <div className="contacto-card">
            <div className="icono">📍</div>
            <h3>Dirección</h3>
            <p>{DIRECCION}</p>
            <a href={MAPS_LINK} target="_blank" rel="noopener noreferrer">
              Cómo llegar →
            </a>
          </div>
          <div className="contacto-card">
            <div className="icono">📞</div>
            <h3>Teléfono / WhatsApp</h3>
            <p>{TELEFONO_VISIBLE}</p>
            <a href={`tel:+${WHATSAPP_NUMERO}`}>Llamar</a>
          </div>
          <div className="contacto-card">
            <div className="icono">🕐</div>
            <h3>Horario de atención</h3>
            <p>Martes a domingo</p>
            <p>5:30 a.m. – 12:00 p.m.</p>
          </div>
        </div>
        <div className="mapa-embed" style={{ marginTop: '1.5rem' }}>
          <iframe src={MAPS_EMBED_SRC} title="Ubicación de Mil Sabores Regionales" loading="lazy" allowFullScreen />
        </div>
      </section>

      <footer className="landing-footer">
        <div className="brand">
          <img src={logo} alt="Mil Sabores Regionales" />
          <span>Mil Sabores Regionales</span>
        </div>
        <span>© {new Date().getFullYear()} Mil Sabores Regionales · Quito, Ecuador</span>
        <Link to="/login">Acceso interno</Link>
      </footer>
    </div>
  );
}
