import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import { validateStudentProfile } from '../utils/validations';

function HomeStudent() {
  const navigate = useNavigate();
  const [nombreAlumno, setNombreAlumno] = useState('');
  const [infoBasica, setInfoBasica] = useState({ career: '', university: '' });
  const [vista, setVista] = useState<'explorar' | 'postulaciones' | 'perfil' | 'curriculum'>('explorar');

  // Estados para datos del Backend
  const [ofertas, setOfertas] = useState<any[]>([]);
  const [postulaciones, setPostulaciones] = useState<any[]>([]);
  const [cargando, setCargando] = useState(false);

  // Estado para editar perfil profesional
  const [perfilEditable, setPerfilEditable] = useState({
    resumen: '',
    habilidades: '' as string | string[],
    experiencias: [] as string[],
    proyectos: [] as string[],
    requiredHours: 0,
    hasUniversityInsurance: false,
    phone: ''
  });

  // Estado para errores del perfil
  const [erroresProfile, setErroresProfile] = useState<Record<string, string>>({});

  // Estado para modal de eliminar cuenta
  const [mostrarModalEliminarCuenta, setMostrarModalEliminarCuenta] = useState(false);

  // Estado para ver detalles de una oferta
  const [ofertaDetalle, setOfertaDetalle] = useState<any>(null);

  // Estados para filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroModalidad, setFiltroModalidad] = useState('');
  const [filtroUbicacion, setFiltroUbicacion] = useState('');

  // Si no hay token, redirecciona al login
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token || role !== 'student') {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    const storedName = localStorage.getItem('userName');
    setNombreAlumno(storedName || 'Alumno');

    // Cargar info básica siempre para mostrar carrera y universidad en el header
    const studentId = localStorage.getItem('userId');
    if (studentId) {
      api.get(`/api/auth/student/${studentId}`)
        .then(data => setInfoBasica({ career: data.career || '', university: data.university || '' }))
        .catch(() => {});
    }

    // Carga inicial según la vista
    if (vista === 'explorar') fetchOfertas();
    if (vista === 'postulaciones') fetchMisPostulaciones();
    if (vista === 'perfil') fetchPerfil();
  }, [vista]); 

  // --- LOGICA DE DATOS ---

  const fetchOfertas = async () => {
    setCargando(true);
    try {
      const data = await api.get('/api/offers');
      //Si data no es un array, se pone uno vacío para evitar crash
      setOfertas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar ofertas:", error);
      setOfertas([]);
    } finally {
      setCargando(false);
    }
  };

  const fetchMisPostulaciones = async () => {
    const studentId = localStorage.getItem('userId');
    if (!studentId) return;

    setCargando(true);
    try {
      const data = await api.get(`/api/applications/student/${studentId}`);
      setPostulaciones(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar postulaciones:", error);
    } finally {
      setCargando(false);
    }
  };

  const fetchPerfil = async () => {
    const studentId = localStorage.getItem('userId');
    if (!studentId) return;

    try {
      const data = await api.get(`/api/auth/student/${studentId}`);

      setPerfilEditable({
        resumen: data.summary || '',
        habilidades: data.skills || [],
        experiencias: data.experience || [],
        proyectos: data.projects || [],
        phone: data.phone || '',
        requiredHours: data.requiredHours || 0,
        hasUniversityInsurance: data.hasUniversityInsurance || false
      });
    } catch (error) {
      console.error("Error al cargar perfil:", error);
    }
  };

  const handlePostular = async (offerId: string) => {
    try {
      // El backend identifica al postulante por el token, no hace falta enviar el studentId
      await api.post('/api/applications/apply', { offerId });
      alert('Postulación enviada con éxito');
      // Recarga las postulaciones para actualizar el estado de los botones
      await fetchMisPostulaciones();
      setOfertaDetalle(null);
    } catch (error) {
      alert(error instanceof ApiError ? ` ${error.message}` : 'Error de conexión con el servidor');
    }
  };

  // Función para verificar si el estudiante ya postulo a una oferta
  const yaPostulo = (offerId: string): boolean => {
    return postulaciones.some((app: any) => app.offerId === offerId || app.offerId?._id === offerId);
  };

  const handleGuardarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    const studentId = localStorage.getItem('userId');

    // Convertir habilidades de string a array si es necesario y filtrar líneas vacías
    const datosAEnviar = {
      summary: perfilEditable.resumen,
      skills: typeof perfilEditable.habilidades === 'string'
        ? perfilEditable.habilidades.split(',').map(h => h.trim()).filter(h => h)
        : perfilEditable.habilidades,
      experience: perfilEditable.experiencias.filter((e: string) => e.trim()),
      projects: perfilEditable.proyectos.filter((p: string) => p.trim()),
      phone: perfilEditable.phone,
      requiredHours: perfilEditable.requiredHours,
      hasUniversityInsurance: perfilEditable.hasUniversityInsurance
    };

    // Validar datos
    const validation = validateStudentProfile(datosAEnviar);
    if (!validation.valid) {
      setErroresProfile(validation.errors);
      return;
    }

    // Limpiar errores si la validación es correcta
    setErroresProfile({});

    try {
      await api.put(`/api/auth/update-profile/${studentId}`, datosAEnviar);
      alert('Perfil actualizado correctamente');
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.data?.errors) {
          const errorMessages = Object.values(error.data.errors).join('\n');
          alert(`Errores de validación:\n${errorMessages}`);
        } else {
          alert(`Error: ${error.message}`);
        }
      } else {
        alert('Error al guardar perfil');
        console.error(error);
      }
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const confirmarEliminarCuenta = async () => {
    const studentId = localStorage.getItem('userId');
    if (!studentId) return;

    try {
      await api.delete(`/api/auth/delete-student/${studentId}`);
      alert('✅ Tu cuenta ha sido eliminada permanentemente');
      localStorage.clear();
      navigate('/login');
    } catch (error) {
      console.error('Error al eliminar cuenta:', error);
      alert(error instanceof ApiError ? `❌ ${error.message}` : 'Error al eliminar la cuenta');
    }
  };

  // Función para filtrar ofertas
  const ofertasFiltradas = ofertas.filter((oferta) => {
    const coincideBusqueda =
      oferta.title.toLowerCase().includes(busqueda.toLowerCase()) ||
      oferta.description.toLowerCase().includes(busqueda.toLowerCase()) ||
      oferta.companyId?.companyName?.toLowerCase().includes(busqueda.toLowerCase());

    const coincideModalidad = filtroModalidad === '' || oferta.modality === filtroModalidad;
    const coincideUbicacion = filtroUbicacion === '' || oferta.location === filtroUbicacion;

    return coincideBusqueda && coincideModalidad && coincideUbicacion;
  });

  // Obtener opciones únicas de ubicación y modalidad
  const ubicacionesUnicas = [...new Set(ofertas.map(o => o.location))].sort();
  const modalidadesUnicas = [...new Set(ofertas.map(o => o.modality))].sort();

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltroModalidad('');
    setFiltroUbicacion('');
  };

  const hayFiltrosActivos = busqueda !== '' || filtroModalidad !== '' || filtroUbicacion !== '';

  return (
    <div style={styles.container}>
      {/* SIDEBAR */}
      <nav style={styles.sidebar}>
        <h2 style={styles.logo}>PORTAL <span style={{fontSize: '0.6rem'}}>ALUMNOS</span></h2>
        <div style={styles.navLinks}>
          <button onClick={() => setVista('explorar')} style={vista === 'explorar' ? styles.activeLink : styles.link}>🔍 Explorar Prácticas</button>
          <button onClick={() => setVista('postulaciones')} style={vista === 'postulaciones' ? styles.activeLink : styles.link}>📋 Mis Postulaciones</button>
          <button onClick={() => setVista('curriculum')} style={vista === 'curriculum' ? styles.activeLink : styles.link}>📄 Mi Curriculum</button>
          <button onClick={() => setVista('perfil')} style={vista === 'perfil' ? styles.activeLink : styles.link}>⚙️ Mi Perfil</button>
        </div>
        <button onClick={handleLogout} style={styles.btnLogout}>Cerrar Sesión</button>
      </nav>

      {/* CONTENIDO PRINCIPAL */}
      <main style={styles.main}>
        <header style={styles.header}>
          <h1>Bienvenido, {nombreAlumno}</h1>
          <p>{infoBasica.career}{infoBasica.university ? ` - ${infoBasica.university}` : ''}</p>
        </header>

        {/* VISTA: EXPLORAR */}
        {vista === 'explorar' && (
          <section>
            <h2 style={{marginBottom: '20px'}}>🔍 Prácticas Disponibles</h2>

            {/* FILTROS */}
            <div style={{backgroundColor: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
              {/* Labels Row */}
              <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '15px', marginBottom: '8px'}}>
                <label style={{fontWeight: 'bold', color: '#475569', fontSize: '0.9rem'}}>Buscar</label>
                <label style={{fontWeight: 'bold', color: '#475569', fontSize: '0.9rem'}}>Modalidad</label>
                <label style={{fontWeight: 'bold', color: '#475569', fontSize: '0.9rem'}}>Ubicación</label>
                <div></div>
              </div>

              {/* Inputs Row */}
              <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '15px', alignItems: 'center'}}>
                {/* Búsqueda */}
                <input
                  type="text"
                  placeholder="Título, empresa, descripción..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  style={{width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.95rem', boxSizing: 'border-box'}}
                />

                {/* Modalidad */}
                <select
                  value={filtroModalidad}
                  onChange={(e) => setFiltroModalidad(e.target.value)}
                  style={{width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.95rem', boxSizing: 'border-box'}}
                >
                  <option value="">Todas</option>
                  {modalidadesUnicas.map(mod => (
                    <option key={mod} value={mod}>{mod}</option>
                  ))}
                </select>

                {/* Ubicación */}
                <select
                  value={filtroUbicacion}
                  onChange={(e) => setFiltroUbicacion(e.target.value)}
                  style={{width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.95rem', boxSizing: 'border-box'}}
                >
                  <option value="">Todas</option>
                  {ubicacionesUnicas.map(ub => (
                    <option key={ub} value={ub}>{ub}</option>
                  ))}
                </select>

                {/* Botón Limpiar */}
                {hayFiltrosActivos && (
                  <button
                    onClick={limpiarFiltros}
                    style={{backgroundColor: '#ef4444', color: 'white', padding: '10px 15px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', height: '40px'}}
                  >
                    Limpiar
                  </button>
                )}
              </div>

              {/* Contador de resultados */}
              <p style={{marginTop: '12px', color: '#64748b', fontSize: '0.9rem'}}>
                Mostrando <strong>{ofertasFiltradas.length}</strong> de <strong>{ofertas.length}</strong> prácticas
              </p>
            </div>

            {cargando ? <p>Cargando ofertas...</p> : (
              <div style={styles.offersGrid}>
                {ofertasFiltradas.map((o) => (
                  <div key={o._id} style={{...styles.offerCard, cursor: 'pointer', transition: 'all 0.3s'}} onClick={() => setOfertaDetalle(o)}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px'}}>
                      <h3 style={{margin: 0, minWidth: 0}}>{o.title}</h3>
                      <span style={styles.badge}>{o.modality}</span>
                    </div>
                    {/*o.companyId trae el objeto de la empresa */}
                    <p style={{color: '#3b82f6', fontWeight: 'bold'}}>
                      {o.companyId?.companyName || 'Empresa'}
                    </p>
                    <p style={styles.offerDescription}>{o.description}</p>
                    <div style={styles.offerFooter}>
                      <span style={{fontSize: '0.8rem', color: '#94a3b8'}}>📍 {o.location}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); if (!yaPostulo(o._id)) handlePostular(o._id); }}
                        disabled={yaPostulo(o._id)}
                        style={{
                          ...styles.btnAction,
                          backgroundColor: yaPostulo(o._id) ? '#cbd5e1' : styles.btnAction.backgroundColor,
                          cursor: yaPostulo(o._id) ? 'not-allowed' : 'pointer',
                          opacity: yaPostulo(o._id) ? 0.6 : 1
                        }}
                      >
                        {yaPostulo(o._id) ? 'Postulado' : 'Postular ahora'}
                      </button>
                    </div>
                  </div>
                ))}
                {ofertasFiltradas.length === 0 && (
                  <p style={{gridColumn: '1 / -1', textAlign: 'center', padding: '40px 20px', color: '#94a3b8'}}>
                    {ofertas.length === 0 ? 'No hay ofertas disponibles por ahora.' : 'No hay prácticas que coincidan con los filtros.'}
                  </p>
                )}
              </div>
            )}
          </section>
        )}

        {/* MODAL: DETALLES DE OFERTA */}
        {ofertaDetalle && (
          <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'flex-end', zIndex: 1000}}>
            <div style={{position: 'relative', backgroundColor: 'white', width: '100%', maxWidth: '500px', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-4px 0 12px rgba(0,0,0,0.15)'}}>
              {/* Header fijo */}
              <div style={{padding: '20px 30px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0}}>
                <h2 style={{margin: 0, color: '#1e293b', fontSize: '1.5rem'}}>{ofertaDetalle.title}</h2>
                <button onClick={() => setOfertaDetalle(null)} style={{background: 'none', border: 'none', fontSize: '28px', cursor: 'pointer', color: '#64748b', padding: '0', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✕</button>
              </div>

              {/* Contenido scrolleable */}
              <div style={{overflowY: 'auto', padding: '30px', flex: 1}}>

              {/* Empresa */}
              <div style={{marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0'}}>
                <h4 style={{color: '#64748b', marginBottom: '8px'}}>Empresa</h4>
                <p style={{margin: '0 0 8px 0', fontSize: '1.1rem', fontWeight: '500', color: '#1e293b'}}>{ofertaDetalle.companyId?.companyName || 'Empresa'}</p>
                {ofertaDetalle.companyId?.description && (
                  <p style={{margin: 0, color: '#475569', fontSize: '0.9rem'}}>{ofertaDetalle.companyId.description}</p>
                )}
                {ofertaDetalle.companyId?.phone && (
                  <p style={{margin: '8px 0 0 0', color: '#475569', fontSize: '0.9rem'}}>📱 {ofertaDetalle.companyId.phone}</p>
                )}
                {ofertaDetalle.companyId?.website && (
                  <p style={{margin: '4px 0 0 0', color: '#3b82f6', fontSize: '0.9rem'}}>🌐 {ofertaDetalle.companyId.website}</p>
                )}
              </div>

              {/* Detalles de la oferta: modalidad, ubicación y remuneración en una sola fila */}
              <div style={{marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px'}}>
                <div>
                  <h4 style={{color: '#64748b', marginBottom: '8px', fontSize: '0.8rem'}}>Modalidad</h4>
                  <p style={{margin: 0, color: '#1e293b'}}>{ofertaDetalle.modality}</p>
                </div>
                <div>
                  <h4 style={{color: '#64748b', marginBottom: '8px', fontSize: '0.8rem'}}>Ubicación</h4>
                  <p style={{margin: 0, color: '#1e293b'}}>📍 {ofertaDetalle.location}</p>
                </div>
                <div>
                  <h4 style={{color: '#64748b', marginBottom: '8px', fontSize: '0.8rem'}}>Remuneración</h4>
                  <p style={{margin: 0, color: '#1e293b'}}>{ofertaDetalle.salary || 'A convenir'}</p>
                </div>
              </div>

              <div style={{marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0'}}>
                <h4 style={{color: '#64748b', marginBottom: '8px'}}>Descripción</h4>
                <p style={{margin: 0, color: '#475569', lineHeight: '1.6'}}>{ofertaDetalle.description}</p>
              </div>

              <div style={{marginBottom: '20px'}}>
                <h4 style={{color: '#64748b', marginBottom: '8px'}}>Requisitos</h4>
                <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                  {ofertaDetalle.requirements && ofertaDetalle.requirements.length > 0 ? (
                    ofertaDetalle.requirements.map((req: string, i: number) => (
                      <span key={i} style={{backgroundColor: '#e0e7ff', color: '#4338ca', padding: '6px 12px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: '500'}}>
                        {req}
                      </span>
                    ))
                  ) : (
                    <p style={{color: '#94a3b8'}}>No especificados</p>
                  )}
                </div>
              </div>

              </div>

              {/* Footer fijo con botón postular */}
              <div style={{padding: '20px 30px', borderTop: '1px solid #e2e8f0', flexShrink: 0}}>
                <button
                  onClick={() => {
                    if (!yaPostulo(ofertaDetalle._id)) {
                      handlePostular(ofertaDetalle._id);
                    }
                  }}
                  disabled={yaPostulo(ofertaDetalle._id)}
                  style={{
                    width: '100%',
                    backgroundColor: yaPostulo(ofertaDetalle._id) ? '#cbd5e1' : '#3b82f6',
                    color: 'white',
                    padding: '12px',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    cursor: yaPostulo(ofertaDetalle._id) ? 'not-allowed' : 'pointer',
                    opacity: yaPostulo(ofertaDetalle._id) ? 0.6 : 1
                  }}
                >
                  {yaPostulo(ofertaDetalle._id) ? 'Ya postulado' : 'Postular a esta práctica'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VISTA: MIS POSTULACIONES */}
        {vista === 'postulaciones' && (
          <section style={styles.card}>
            <h2>Mis Postulaciones</h2>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Empresa</th>
                  <th style={styles.th}>Práctica</th>
                  <th style={styles.th}>Fecha</th>
                  <th style={styles.th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {postulaciones.map((p) => (
                  <React.Fragment key={p._id}>
                    <tr style={!p.offerId ? {backgroundColor: '#f3f4f6', opacity: 0.7} : p.status === 'accepted' ? {backgroundColor: '#f0fdf4'} : p.status === 'rejected' ? {backgroundColor: '#fef2f2'} : {}}>
                      {/* Navegación profunda con ?. para evitar errores si el populate falla */}
                      <td style={styles.td}>{p.offerId?.companyId?.companyName || '—'}</td>
                      <td style={{...styles.td, color: !p.offerId ? '#9ca3af' : 'inherit', fontStyle: !p.offerId ? 'italic' : 'normal'}}>
                        {p.offerId?.title || '🔒 Oferta cerrada'}
                      </td>
                      <td style={styles.td}>{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td style={styles.td}>
                        <span style={{
                          color: !p.offerId ? '#9ca3af' : (p.status === 'accepted' ? '#15803d' : p.status === 'rejected' ? '#dc3545' : '#f59e0b'),
                          fontWeight: 'bold'
                        }}>
                          {!p.offerId ? 'Cerrada' : (p.status === 'pending' ? 'Pendiente' : p.status === 'accepted' ? '✓ Aceptado' : '✕ Rechazado')}
                        </span>
                      </td>
                    </tr>
                    {/* Fila de feedback si existe */}
                    {p.feedbackMessage && (
                      <tr style={{backgroundColor: p.status === 'accepted' ? '#dcfce7' : '#fee2e2'}}>
                        <td colSpan={4} style={{padding: '15px', borderBottom: '1px solid #f1f5f9'}}>
                          <p style={{margin: '0 0 8px 0', fontSize: '0.9rem', fontWeight: 'bold', color: p.status === 'accepted' ? '#15803d' : '#dc3545'}}>
                            {p.status === 'accepted' ? '🎉 Mensaje de aceptación:' : '📢 Mensaje de rechazo:'}
                          </p>
                          <p style={{margin: 0, fontSize: '0.95rem', color: '#334155', lineHeight: '1.5'}}>{p.feedbackMessage}</p>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
            {postulaciones.length === 0 && <p style={{textAlign: 'center', padding: '20px'}}>Aún no has postulado a ninguna práctica.</p>}
          </section>
        )}

        {/* VISTA: MI CURRICULUM */}
        {vista === 'curriculum' && (
          <section style={styles.card}>
            <h2>Mi Curriculum Generado</h2>
            <p style={{color: '#64748b', marginBottom: '20px'}}>Tu CV se genera automáticamente basado en tu perfil. Puedes verlo y descargarlo como PDF.</p>
            <a href={`/curriculum/${localStorage.getItem('userId')}`} target="_blank" rel="noopener noreferrer" style={{
              display: 'inline-block',
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '6px',
              textDecoration: 'none',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}>
              📄 Ver / Descargar CV
            </a>
          </section>
        )}

        {/* VISTA: MI PERFIL */}
        {vista === 'perfil' && (
          <section style={styles.card}>
            <h2>Mi Perfil Profesional</h2>
            <form onSubmit={handleGuardarPerfil} style={{marginTop: '20px'}}>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>Resumen Profesional:</strong>
                <textarea
                  value={perfilEditable.resumen}
                  onChange={(e) => {
                    setPerfilEditable({...perfilEditable, resumen: e.target.value});
                    if (erroresProfile.summary) setErroresProfile({...erroresProfile, summary: ''});
                  }}
                  placeholder="Cuéntanos sobre ti en máximo 200 palabras..."
                  style={{width: '100%', padding: '10px', marginTop: '5px', borderRadius: '6px', border: erroresProfile.summary ? '1px solid #dc2626' : '1px solid #cbd5e1', minHeight: '80px', boxSizing: 'border-box', fontFamily: 'Arial, sans-serif'}}
                />
                {erroresProfile.summary && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{erroresProfile.summary}</p>}
              </label>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>Teléfono:</strong>
                <input
                  type="text"
                  value={perfilEditable.phone}
                  onChange={(e) => {
                    setPerfilEditable({...perfilEditable, phone: e.target.value});
                    if (erroresProfile.phone) setErroresProfile({...erroresProfile, phone: ''});
                  }}
                  placeholder="+56912345678"
                  style={{width: '100%', padding: '10px', marginTop: '5px', borderRadius: '6px', border: erroresProfile.phone ? '1px solid #dc2626' : '1px solid #cbd5e1', boxSizing: 'border-box'}}
                />
                {erroresProfile.phone && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{erroresProfile.phone}</p>}
              </label>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>Habilidades Técnicas (separadas por coma):</strong>
                <input
                  type="text"
                  value={typeof perfilEditable.habilidades === 'string' ? perfilEditable.habilidades : perfilEditable.habilidades.join(', ')}
                  onChange={(e) => {
                    setPerfilEditable({...perfilEditable, habilidades: e.target.value});
                    if (erroresProfile.skills) setErroresProfile({...erroresProfile, skills: ''});
                  }}
                  placeholder="React, Python, SQL, JavaScript..."
                  style={{width: '100%', padding: '10px', marginTop: '5px', borderRadius: '6px', border: erroresProfile.skills ? '1px solid #dc2626' : '1px solid #cbd5e1', boxSizing: 'border-box'}}
                />
                {erroresProfile.skills && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{erroresProfile.skills}</p>}
              </label>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>Experiencias y Voluntariado:</strong>
                <textarea
                  value={perfilEditable.experiencias.join('\n')}
                  onChange={(e) => {
                    setPerfilEditable({...perfilEditable, experiencias: e.target.value.split('\n')});
                    if (erroresProfile.experience) setErroresProfile({...erroresProfile, experience: ''});
                  }}
                  placeholder="Una línea por experiencia&#10;Ej: Voluntariado en ONG XYZ (2023)&#10;Ej: Práctica en Empresa ABC"
                  style={{width: '100%', padding: '10px', marginTop: '5px', borderRadius: '6px', border: erroresProfile.experience ? '1px solid #dc2626' : '1px solid #cbd5e1', minHeight: '80px', boxSizing: 'border-box', fontFamily: 'Arial, sans-serif', resize: 'vertical'}}
                />
                {erroresProfile.experience && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{erroresProfile.experience}</p>}
              </label>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>Proyectos Destacados:</strong>
                <textarea
                  value={perfilEditable.proyectos.join('\n')}
                  onChange={(e) => {
                    setPerfilEditable({...perfilEditable, proyectos: e.target.value.split('\n')});
                    if (erroresProfile.projects) setErroresProfile({...erroresProfile, projects: ''});
                  }}
                  placeholder="Una línea por proyecto&#10;Ej: App de gestión de tareas con React&#10;Ej: Sistema de base de datos SQL"
                  style={{width: '100%', padding: '10px', marginTop: '5px', borderRadius: '6px', border: erroresProfile.projects ? '1px solid #dc2626' : '1px solid #cbd5e1', minHeight: '80px', boxSizing: 'border-box', fontFamily: 'Arial, sans-serif', resize: 'vertical'}}
                />
                {erroresProfile.projects && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{erroresProfile.projects}</p>}
              </label>

              <div style={{borderTop: '2px solid #e2e8f0', paddingTop: '20px', marginTop: '20px'}}>
                <h3 style={{color: '#1e293b', marginBottom: '15px'}}>Requisitos de Práctica</h3>

                <label style={{display: 'block', marginBottom: '15px'}}>
                  <strong>Horas de práctica requeridas:</strong>
                  <input
                    type="number"
                    value={perfilEditable.requiredHours}
                    onChange={(e) => {
                      setPerfilEditable({...perfilEditable, requiredHours: parseInt(e.target.value) || 0});
                      if (erroresProfile.requiredHours) setErroresProfile({...erroresProfile, requiredHours: ''});
                    }}
                    placeholder="Ej: 160"
                    min="1"
                    max="999"
                    style={{width: '100%', padding: '10px', marginTop: '5px', borderRadius: '6px', border: erroresProfile.requiredHours ? '1px solid #dc2626' : '1px solid #cbd5e1', boxSizing: 'border-box'}}
                  />
                  {erroresProfile.requiredHours && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{erroresProfile.requiredHours}</p>}
                </label>

                <label style={{display: 'block', marginBottom: '15px'}}>
                  <input
                    type="checkbox"
                    checked={perfilEditable.hasUniversityInsurance}
                    onChange={(e) => setPerfilEditable({...perfilEditable, hasUniversityInsurance: e.target.checked})}
                    style={{marginRight: '8px', width: '18px', height: '18px', cursor: 'pointer'}}
                  />
                  <strong style={{cursor: 'pointer'}}>Tengo seguro de la universidad</strong>
                </label>
              </div>

              <button type="submit" style={{backgroundColor: '#3b82f6', color: 'white', padding: '12px 24px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold', marginTop: '20px'}}>
                💾 Guardar Cambios
              </button>
            </form>

            <div style={{marginTop: '40px', paddingTop: '20px', borderTop: '2px solid #e2e8f0'}}>
              <p style={{color: '#64748b', fontSize: '0.9rem', marginBottom: '15px'}}>
                <strong>  Cuidado:</strong> Esta acción no se puede deshacer
              </p>
              <button
                onClick={() => setMostrarModalEliminarCuenta(true)}
                style={{backgroundColor: '#dc2626', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.95rem', fontWeight: '600'}}
              >
                🗑️ Eliminar mi cuenta permanentemente
              </button>
            </div>
          </section>
        )}
      </main>

      {/* MODAL DE CONFIRMACIÓN ELIMINAR CUENTA */}
      {mostrarModalEliminarCuenta && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            padding: '30px',
            maxWidth: '450px',
            width: '90%',
            textAlign: 'center'
          }}>
            <div style={{fontSize: '2.5rem', marginBottom: '15px'}}>⚠️</div>
            <h3 style={{margin: '0 0 10px 0', color: '#1e293b', fontSize: '1.3rem'}}>Eliminar Cuenta</h3>
            <p style={{color: '#64748b', margin: '0 0 15px 0', lineHeight: '1.6'}}>
              ¿Estás seguro de que deseas eliminar tu cuenta?
            </p>
            <p style={{color: '#dc2626', fontSize: '0.9rem', margin: '0 0 20px 0', fontWeight: '500'}}>
              Se eliminarán: Tu perfil, todas tus postulaciones y tus datos personales.
              <br/>
              Esta acción <strong>NO se puede deshacer</strong>.
            </p>
            <div style={{display: 'flex', gap: '12px', justifyContent: 'center'}}>
              <button
                onClick={() => setMostrarModalEliminarCuenta(false)}
                style={{
                  padding: '10px 24px',
                  backgroundColor: '#e2e8f0',
                  color: '#334155',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#cbd5e1'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#e2e8f0'}
              >
                Cancelar
              </button>
              <button
                onClick={confirmarEliminarCuenta}
                style={{
                  padding: '10px 24px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
              >
                Eliminar Permanentemente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ESTILOS (Manteniendo la estética de la UNAB y COFLICH)
const styles: { [key: string]: React.CSSProperties } = {
  container: { display: 'flex', height: '100vh', backgroundColor: '#f8fafc' },
  sidebar: { width: '260px', flexShrink: 0, backgroundColor: '#1e293b', color: 'white', padding: '30px', display: 'flex', flexDirection: 'column' },
  logo: { color: '#60a5fa', marginBottom: '40px', letterSpacing: '1px' },
  navLinks: { display: 'flex', flexDirection: 'column', gap: '15px', flexGrow: 1 },
  link: { background: 'none', border: 'none', color: '#94a3b8', textAlign: 'left', padding: '12px', cursor: 'pointer', fontSize: '1rem' },
  activeLink: { backgroundColor: '#334155', border: 'none', color: '#60a5fa', textAlign: 'left', padding: '12px', cursor: 'pointer', borderRadius: '8px', fontWeight: 'bold' },
  btnLogout: { backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer' },
  main: { flexGrow: 1, padding: '40px', overflowY: 'auto' },
  header: { marginBottom: '40px' },
  offersGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
  offerCard: { backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' },
  offerDescription: { color: '#64748b', fontSize: '0.9rem', margin: '15px 0', height: '60px', overflow: 'hidden' },
  offerFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '15px' },
  badge: { backgroundColor: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', flexShrink: 0, whiteSpace: 'nowrap' },
  btnAction: { backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' },
  card: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px', borderBottom: '2px solid #f1f5f9', color: '#64748b' },
  td: { padding: '12px', borderBottom: '1px solid #f1f5f9' }
};

export default HomeStudent;