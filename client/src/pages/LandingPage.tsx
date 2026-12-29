import { Link } from 'react-router-dom';
import '../styles/LandingPage.css';

function LandingPage() {
  return (
    <div className="landing-container">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">
          <span className="logo-dot"></span>
          Portal Prácticas
        </div>
        <div className="nav-links">
          <Link to="/login" className="btn-acceso">Acceso / Registro</Link>
        </div>
      </nav>

      {/* HERO */}
      <header className="hero">
        <span className="hero-badge">Plataforma de Prácticas Profesionales</span>
        <h1>Conecta con tu <span className="hero-highlight">Futuro Profesional</span></h1>
        <p>Simplifica tu búsqueda de práctica, genera tu CV automático y encuentra la empresa ideal.</p>
        <Link to="/login" className="cta-button">Empezar Ahora →</Link>
      </header>

      {/* FEATURES */}
      <section className="features">
        <div className="section-header">
          <h2>Todo en un solo lugar</h2>
          <p>Las herramientas que necesitas para tu práctica profesional</p>
        </div>
        <div className="features-grid">

          <div className="feature-card">
            <div className="feature-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
              </svg>
            </div>
            <h3>CV Automático</h3>
            <p>Genera un currículum profesional estandarizado basado en tu perfil con un solo clic.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </div>
            <h3>Marketplace de Ofertas</h3>
            <p>Accede a las mejores empresas del país y filtra por área de interés.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <h3>Seguimiento en Tiempo Real</h3>
            <p>Postula con un clic y sigue el estado de tus solicitudes en cada etapa del proceso.</p>
          </div>

        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section className="how-it-works">
        <div className="section-header">
          <h2>¿Cómo funciona?</h2>
          <p>En tres pasos simples</p>
        </div>
        <div className="steps">
          <div className="step">
            <div className="step-number">01</div>
            <h3>Crea tu perfil</h3>
            <p>Regístrate como estudiante y completa tu información académica.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">02</div>
            <h3>Explora ofertas</h3>
            <p>Busca y filtra prácticas según tu área de interés.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">03</div>
            <h3>Postula y conecta</h3>
            <p>Envía tu postulación con CV automático y espera la respuesta de la empresa.</p>
          </div>
        </div>
      </section>

      {/* ALCANCE DE LA PLATAFORMA */}
      <section className="scope-info">
        <div className="scope-inner">
          <div className="scope-icon">ℹ️</div>
          <div className="scope-content">
            <h3>¿Qué significa ser aceptado?</h3>
            <p>
              Esta plataforma gestiona el <strong>proceso de vinculación inicial</strong> entre estudiantes y empresas.
              Ser "aceptado" dentro del portal significa que la empresa ha decidido <strong>iniciar contacto contigo</strong> para
              continuar el proceso de selección — no que la práctica esté formalmente confirmada.
              La formalización final (convenios, seguros, contratos) se realiza directamente entre las partes
              por los canales habituales de cada institución.
            </p>
          </div>
        </div>
      </section>

      {/* CTA EMPRESAS */}
      <section className="company-cta">
        <h2>¿Buscas talento joven?</h2>
        <p>Publica tus vacantes de práctica y encuentra al candidato ideal entre cientos de estudiantes.</p>
        <Link to="/register-company" className="cta-button cta-dark">Registrar mi Empresa →</Link>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-logo">Portal Prácticas</div>
        <p className="footer-text">Conectando el futuro profesional de Chile.</p>
      </footer>

    </div>
  );
}

export default LandingPage;
