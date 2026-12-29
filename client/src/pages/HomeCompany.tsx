import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

function HomeCompany() {
  const navigate = useNavigate();
  const [nombreEmpresa, setNombreEmpresa] = useState('');
  const [vista, setVista] = useState<'dashboard' | 'crear' | 'ofertas' | 'postulantes' | 'perfil'>('dashboard');
  const [ofertas, setOfertas] = useState<any[]>([]);
  const [cargando, setCargando] = useState(false);
  const [postulantesOferta, setPostulantesOferta] = useState<any[]>([]);
  const [ofertaSeleccionada, setOfertaSeleccionada] = useState<string | null>(null);

  // Si no hay token, redirecciona al login
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token || role !== 'company') {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  // 1. Se sincronizan de los campos con el Modelo Offer.ts
  const [nuevaOferta, setNuevaOferta] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    modality: 'Presencial',
    requirements: ''
  });

  // Estados para editar oferta
  const [ofertaEnEdicion, setOfertaEnEdicion] = useState<string | null>(null);

  // Estados para búsqueda y filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroModalidad, setFiltroModalidad] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

  // Estados para perfil de empresa
  const [datosEmpresa, setDatosEmpresa] = useState({
    companyName: '',
    companyRUT: '',
    industry: '',
    phone: '',
    website: '',
    description: ''
  });

  // Estados para retroalimentación
  const [mostrarFeedback, setMostrarFeedback] = useState(false);
  const [feedbackApplicationId, setFeedbackApplicationId] = useState<string | null>(null);
  const [feedbackEstado, setFeedbackEstado] = useState<'accepted' | 'rejected' | null>(null);
  const [feedbackMensaje, setFeedbackMensaje] = useState('');

  // Estados para modal de confirmación de eliminación
  const [mostrarModalEliminar, setMostrarModalEliminar] = useState(false);
  const [ofertaAEliminar, setOfertaAEliminar] = useState<string | null>(null);

  // Estado para modal de eliminar cuenta
  const [mostrarModalEliminarCuenta, setMostrarModalEliminarCuenta] = useState(false);

  // Estado para postulaciones (para el gráfico de estado)
  const [todasLasPostulaciones, setTodasLasPostulaciones] = useState<any[]>([]);

  // Mensajes predefinidos
  const mensajesPredefinidos = {
    accepted: [
      '¡Felicitaciones! Has sido seleccionado. Nos contactaremos a través de tu correo electrónico en los próximos días con los detalles.',
      '¡Bienvenido al equipo! Nos comunicaremos por teléfono en las próximas 24 horas para acordar los detalles de la práctica.',
      'Tu perfil fue seleccionado. Nos pondremos en contacto vía correo electrónico y LinkedIn para seguir con el proceso.'
    ],
    rejected: [
      'Agradecemos tu interés. Hemos seleccionado otros candidatos, pero nos contactaremos por correo si hay retroalimentación para compartirte.',
      'Tu perfil es de calidad, pero en esta ocasión necesitábamos otra experiencia. Estaremos atento a tu perfil para futuras oportunidades.',
      'Gracias por postularte. Nos comunicaremos por correo si tenemos una oportunidad mejor alineada a tu perfil en el futuro.'
    ]
  };

  useEffect(() => {
    const storedName = localStorage.getItem('userName');
    setNombreEmpresa(storedName || 'Empresa');

    if (vista === 'ofertas' || vista === 'dashboard') {
      fetchOfertas();
      if (vista === 'dashboard') fetchEstadoPostulaciones();
    }
    if (vista === 'perfil') {
      fetchEmpresaPerfil();
    }
  }, [vista]);

  const fetchOfertas = async () => {
    const empresaId = localStorage.getItem('userId');
    if (!empresaId) {
      setOfertas([]);
      return;
    }

    setCargando(true);
    try {
      const data = await api.get(`/api/offers/company/${empresaId}`);
      // Si no es array, se usa uno vacío
      setOfertas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar ofertas:", error);
      setOfertas([]);
    } finally {
      setCargando(false);
    }
  };

  const handleSubmitOferta = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload = {
        ...nuevaOferta,
        requirements: nuevaOferta.requirements.split(',').map(r => r.trim())
      };

      // El backend identifica a la empresa dueña por el token, no hace falta enviar companyId
      if (ofertaEnEdicion) {
        await api.put(`/api/offers/${ofertaEnEdicion}`, payload);
      } else {
        await api.post('/api/offers/create', payload);
      }

      alert(ofertaEnEdicion ? '✅ Oferta actualizada con éxito' : '✅ Oferta publicada con éxito');
      setVista('ofertas');
      setNuevaOferta({ title: '', description: '', location: '', salary: '', modality: 'Presencial', requirements: '' });
      setOfertaEnEdicion(null);
      fetchOfertas();
    } catch (error) {
      console.error("Error al guardar oferta:", error);
      alert(error instanceof ApiError ? `❌ ${error.message}` : 'Error al guardar la oferta');
    }
  };

  const handleEditarOferta = (oferta: any) => {
    setNuevaOferta({
      title: oferta.title,
      description: oferta.description,
      location: oferta.location,
      salary: oferta.salary,
      modality: oferta.modality,
      requirements: Array.isArray(oferta.requirements) ? oferta.requirements.join(', ') : oferta.requirements
    });
    setOfertaEnEdicion(oferta._id);
    setVista('crear');
  };

  const handleEliminarOferta = (offerId: string) => {
    setOfertaAEliminar(offerId);
    setMostrarModalEliminar(true);
  };

  const confirmarEliminarOferta = async () => {
    if (!ofertaAEliminar) return;

    try {
      const data = await api.delete(`/api/offers/${ofertaAEliminar}`);
      alert(`✅ Oferta eliminada. Se eliminaron ${data.postulacionesEnHistorial} postulaciones.`);
      fetchOfertas();
      setMostrarModalEliminar(false);
      setOfertaAEliminar(null);
    } catch (error) {
      console.error("Error al eliminar oferta:", error);
      alert(error instanceof ApiError ? `❌ ${error.message}` : 'Error al eliminar la oferta');
    }
  };

  const cancelarEliminar = () => {
    setMostrarModalEliminar(false);
    setOfertaAEliminar(null);
  };

  const confirmarEliminarCuenta = async () => {
    const empresaId = localStorage.getItem('userId');
    if (!empresaId) return;

    try {
      await api.delete(`/api/auth/delete-company/${empresaId}`);
      alert('✅ Tu cuenta de empresa ha sido eliminada permanentemente');
      localStorage.clear();
      navigate('/login');
    } catch (error) {
      console.error('Error al eliminar cuenta:', error);
      alert(error instanceof ApiError ? `❌ ${error.message}` : 'Error al eliminar la cuenta');
    }
  };

  const fetchPostulantes = async (offerId: string) => {
    setCargando(true);
    try {
      const data = await api.get(`/api/applications/offer/${offerId}`);
      setPostulantesOferta(Array.isArray(data) ? data : []);
      setOfertaSeleccionada(offerId);
      setVista('postulantes');
    } catch (error) {
      console.error("Error al cargar postulantes:", error);
      setPostulantesOferta([]);
    } finally {
      setCargando(false);
    }
  };

  const fetchEstadoPostulaciones = async () => {
    const empresaId = localStorage.getItem('userId');
    if (!empresaId) {
      setTodasLasPostulaciones([]);
      return;
    }

    try {
      const data = await api.get(`/api/applications/company/${empresaId}`);
      setTodasLasPostulaciones(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar estado de postulaciones:", error);
      setTodasLasPostulaciones([]);
    }
  };

  const handleCambiarEstado = (applicationId: string, estado: 'accepted' | 'rejected') => {
    setFeedbackApplicationId(applicationId);
    setFeedbackEstado(estado);
    setFeedbackMensaje('');
    setMostrarFeedback(true);
  };

  const handleEnviarFeedback = async () => {
    if (!feedbackApplicationId || !feedbackEstado) return;

    try {
      await api.patch(`/api/applications/${feedbackApplicationId}/status`, {
        nuevoEstado: feedbackEstado,
        feedbackMessage: feedbackMensaje
      });

      alert(`✅ Postulante ${feedbackEstado === 'accepted' ? 'aceptado' : 'rechazado'}`);
      setMostrarFeedback(false);
      if (ofertaSeleccionada) {
        fetchPostulantes(ofertaSeleccionada);
      }
    } catch (error) {
      alert(error instanceof ApiError ? error.message : 'Error al actualizar estado');
      console.error(error);
    }
  };

  // Función para filtrar ofertas
  const ofertasFiltradas = ofertas.filter(oferta => {
    const coincideBusqueda = oferta.title.toLowerCase().includes(busqueda.toLowerCase()) ||
                             oferta.description.toLowerCase().includes(busqueda.toLowerCase());
    const coincideModalidad = !filtroModalidad || oferta.modality === filtroModalidad;
    const coincideEstado = !filtroEstado || oferta.status === filtroEstado;

    return coincideBusqueda && coincideModalidad && coincideEstado;
  });

  // Cargar datos de la empresa
  const fetchEmpresaPerfil = async () => {
    const empresaId = localStorage.getItem('userId');
    if (!empresaId) return;

    try {
      const data = await api.get(`/api/auth/company/${empresaId}`);
      setDatosEmpresa({
        companyName: data.companyName || '',
        companyRUT: data.companyRUT || '',
        industry: data.industry || '',
        phone: data.phone || '',
        website: data.website || '',
        description: data.description || ''
      });
    } catch (error) {
      console.error("Error al cargar perfil:", error);
    }
  };

  const handleGuardarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    const empresaId = localStorage.getItem('userId');

    try {
      await api.put(`/api/auth/update-company-profile/${empresaId}`, datosEmpresa);
      alert('✅ Perfil actualizado exitosamente');
      setNombreEmpresa(datosEmpresa.companyName);
      localStorage.setItem('userName', datosEmpresa.companyName);
    } catch (error) {
      console.error("Error al guardar:", error);
      alert(error instanceof ApiError ? `❌ Error: ${error.message}` : 'Error al guardar el perfil');
    }
  };

  // Datos para el gráfico 1 (ofertas vs postulantes)
  const datosGrafico = ofertas.map(oferta => ({
    name: oferta.title.length > 12 ? oferta.title.substring(0, 12) + '...' : oferta.title,
    postulantes: oferta.applicants?.length || 0
  }));

  // Contar postulantes nuevos esta semana
  const haceUnaSemana = new Date();
  haceUnaSemana.setDate(haceUnaSemana.getDate() - 7);

  let postulantesEstaSemana = 0;
  ofertas.forEach(oferta => {
    oferta.applicants?.forEach((postulante: any) => {
    });
  });

  // Contar ofertas creadas esta semana
  const ofertasEstaSemana = ofertas.filter(oferta => {
    const fechaOferta = new Date(oferta.createdAt);
    return fechaOferta >= haceUnaSemana;
  }).length;

  // Datos para el gráfico 2 (estado de postulaciones)
  let estadoAceptadas = 0;
  let estadoRechazadas = 0;
  let estadoPendientes = 0;

  todasLasPostulaciones.forEach(postulacion => {
    if (postulacion.status === 'accepted') estadoAceptadas++;
    else if (postulacion.status === 'rejected') estadoRechazadas++;
    else estadoPendientes++;
  });

  const datosEstado = [
    { name: 'Aceptadas', value: estadoAceptadas, color: '#10b981' },
    { name: 'Rechazadas', value: estadoRechazadas, color: '#ef4444' },
    { name: 'Pendientes', value: estadoPendientes, color: '#f59e0b' }
  ].filter(item => item.value > 0);

  return (
    <div style={styles.container}>
      <nav style={styles.sidebar}>
        <h2 style={styles.logo}>PORTAL <span style={{fontSize: '0.6rem'}}>PRÁCTICAS</span></h2>
        <div style={styles.navLinks}>
          <button onClick={() => setVista('dashboard')} style={vista === 'dashboard' ? styles.activeLink : styles.link}>📊 Dashboard</button>
          <button onClick={() => setVista('crear')} style={vista === 'crear' ? styles.activeLink : styles.link}>➕ Publicar Práctica</button>
          <button onClick={() => setVista('ofertas')} style={vista === 'ofertas' ? styles.activeLink : styles.link}>📁 Mis Ofertas</button>
          <button onClick={() => setVista('perfil')} style={vista === 'perfil' ? styles.activeLink : styles.link}>⚙️ Mi Perfil</button>
        </div>
        <button onClick={() => { localStorage.clear(); navigate('/login'); }} style={styles.btnLogout}>Cerrar Sesión</button>
      </nav>

      <main style={styles.main}>
        <header style={styles.header}>
          <h1>Panel de {nombreEmpresa}</h1>
        </header>

        {vista === 'dashboard' && (
          <div>
            {/* KPIs - COMPACTOS */}
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px'}}>
              {/* KPI 1: Ofertas Activas */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                padding: '16px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                borderLeft: '4px solid #3b82f6'
              }}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                  <div>
                    <p style={{color: '#94a3b8', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', margin: 0, letterSpacing: '0.5px'}}>Ofertas</p>
                    <h3 style={{fontSize: '1.75rem', margin: '4px 0 0 0', color: '#1e293b', fontWeight: '700'}}>{ofertas.length}</h3>
                  </div>
                  <div style={{fontSize: '1.8rem'}}>📁</div>
                </div>
              </div>

              {/* KPI 2: Postulantes Totales */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                padding: '16px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                borderLeft: '4px solid #10b981'
              }}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                  <div>
                    <p style={{color: '#94a3b8', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', margin: 0, letterSpacing: '0.5px'}}>Postulantes</p>
                    <h3 style={{fontSize: '1.75rem', margin: '4px 0 0 0', color: '#1e293b', fontWeight: '700'}}>{ofertas.reduce((total, oferta) => total + (oferta.applicants?.length || 0), 0)}</h3>
                  </div>
                  <div style={{fontSize: '1.8rem'}}>👥</div>
                </div>
              </div>

              {/* KPI 3: Esta Semana */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                padding: '16px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                borderLeft: '4px solid #f59e0b'
              }}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                  <div>
                    <p style={{color: '#94a3b8', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', margin: 0, letterSpacing: '0.5px'}}>Esta Semana</p>
                    <h3 style={{fontSize: '1.75rem', margin: '4px 0 0 0', color: '#1e293b', fontWeight: '700'}}>{ofertasEstaSemana}</h3>
                  </div>
                  <div style={{fontSize: '1.8rem'}}>📈</div>
                </div>
              </div>

              {/* KPI 4: Oferta Top */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                padding: '16px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                borderLeft: '4px solid #8b5cf6'
              }}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                  <div>
                    <p style={{color: '#94a3b8', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', margin: 0, letterSpacing: '0.5px'}}>Top</p>
                    <h3 style={{fontSize: '1rem', margin: '4px 0 0 0', color: '#1e293b', fontWeight: '700', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
                      {datosGrafico.length > 0 ? datosGrafico.reduce((prev, current) => current.postulantes > prev.postulantes ? current : prev).name : '-'}
                    </h3>
                  </div>
                  <div style={{fontSize: '1.8rem'}}>⭐</div>
                </div>
              </div>
            </div>

            {/* GRÁFICOS - LADO A LADO Y COMPACTOS */}
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px'}}>
              {/* GRÁFICO 1: Postulantes por Oferta */}
              <div style={{backgroundColor: 'white', borderRadius: '8px', padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'}}>
                <div style={{marginBottom: '12px'}}>
                  <h3 style={{margin: '0 0 3px 0', color: '#1e293b', fontSize: '1rem', fontWeight: '700'}}>📊 Postulantes</h3>
                  <p style={{margin: 0, color: '#64748b', fontSize: '0.8rem'}}>Por oferta</p>
                </div>
                {datosGrafico.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={datosGrafico} margin={{top: 10, right: 15, left: 0, bottom: 25}}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} style={{fontSize: '0.7rem', fill: '#64748b'}} />
                      <YAxis style={{fontSize: '0.7rem', fill: '#64748b'}} width={25} domain={[0, Math.max(5, Math.max(...datosGrafico.map(d => d.postulantes), 1))]} />
                      <Tooltip contentStyle={{backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.8rem'}} />
                      <Bar dataKey="postulantes" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{textAlign: 'center', padding: '40px 20px', color: '#94a3b8', fontSize: '0.85rem'}}>
                    📭 Sin ofertas
                  </div>
                )}
              </div>

              {/* GRÁFICO 2: Estado de Postulaciones */}
              <div style={{backgroundColor: 'white', borderRadius: '8px', padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'}}>
                <div style={{marginBottom: '12px'}}>
                  <h3 style={{margin: '0 0 3px 0', color: '#1e293b', fontSize: '1rem', fontWeight: '700'}}>📈 Estado</h3>
                  <p style={{margin: 0, color: '#64748b', fontSize: '0.8rem'}}>Postulaciones</p>
                </div>
                {datosEstado.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={datosEstado} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={2} dataKey="value">
                        {datosEstado.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value}`} contentStyle={{backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.8rem'}} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{textAlign: 'center', padding: '40px 20px', color: '#94a3b8', fontSize: '0.85rem'}}>
                    📭 Sin postulaciones
                  </div>
                )}
                {datosEstado.length > 0 && (
                  <div style={{marginTop: '12px', display: 'flex', justifyContent: 'space-around', fontSize: '0.8rem'}}>
                    {datosEstado.map(item => (
                      <div key={item.name} style={{textAlign: 'center'}}>
                        <div style={{color: item.color, fontWeight: '700', fontSize: '1.1rem'}}>{item.value}</div>
                        <div style={{color: '#64748b', fontSize: '0.75rem'}}>{item.name}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* INFORMACIÓN ADICIONAL - Solo si no hay ofertas */}
            {datosGrafico.length === 0 && (
              <div style={{
                backgroundColor: '#f0f9ff',
                border: '1px solid #bae6fd',
                borderRadius: '8px',
                padding: '16px',
                textAlign: 'center',
                color: '#0369a1',
                fontSize: '0.9rem'
              }}>
                <p style={{fontWeight: '600', margin: '0 0 8px 0'}}>¿Listo para publicar tu primera oferta?</p>
                <button
                  onClick={() => setVista('crear')}
                  style={{
                    backgroundColor: '#0369a1',
                    color: 'white',
                    padding: '8px 16px',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: '600'
                  }}
                >
                  ➕ Publicar
                </button>
              </div>
            )}
          </div>
        )}

        {vista === 'crear' && (
          <form onSubmit={handleSubmitOferta} style={styles.form}>
            <h2>{ofertaEnEdicion ? 'Editar Vacante' : 'Publicar Vacante'}</h2>
            <input type="text" placeholder="Cargo (Ej: Desarrollador Junior)" value={nuevaOferta.title} onChange={e => setNuevaOferta({...nuevaOferta, title: e.target.value})} required style={styles.input} />
            <textarea placeholder="Descripción del cargo y beneficios..." value={nuevaOferta.description} onChange={e => setNuevaOferta({...nuevaOferta, description: e.target.value})} required style={{...styles.input, height: '100px'}} />
            <div style={{display: 'flex', gap: '10px'}}>
                <input type="text" placeholder="Ubicación" value={nuevaOferta.location} onChange={e => setNuevaOferta({...nuevaOferta, location: e.target.value})} required style={styles.input} />
                <select value={nuevaOferta.modality} onChange={e => setNuevaOferta({...nuevaOferta, modality: e.target.value})} style={styles.input}>
                    <option value="Presencial">Presencial</option>
                    <option value="Remoto">Remoto</option>
                    <option value="Híbrido">Híbrido</option>
                </select>
            </div>
            <input type="text" placeholder="Remuneración (Asignación práctica)" value={nuevaOferta.salary} onChange={e => setNuevaOferta({...nuevaOferta, salary: e.target.value})} style={styles.input} />
            <input type="text" placeholder="Requisitos separados por coma (React, SQL, Inglés)" value={nuevaOferta.requirements} onChange={e => setNuevaOferta({...nuevaOferta, requirements: e.target.value})} style={styles.input} />
            <div style={{display: 'flex', gap: '10px'}}>
              <button type="submit" style={styles.btnSubmit}>{ofertaEnEdicion ? 'Actualizar Oferta' : 'Confirmar Publicación'}</button>
              {ofertaEnEdicion && (
                <button type="button" onClick={() => { setOfertaEnEdicion(null); setNuevaOferta({ title: '', description: '', location: '', salary: '', modality: 'Presencial', requirements: '' }); setVista('ofertas'); }} style={{...styles.btnSubmit, backgroundColor: '#94a3b8'}}>Cancelar</button>
              )}
            </div>
          </form>
        )}

        {vista === 'ofertas' && (
          <div style={styles.card}>
            <h3>Gestión de Ofertas</h3>

            {/* BÚSQUEDA Y FILTROS */}
            <div style={{marginBottom: '20px', backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0'}}>
              {/* ROW 1: BÚSQUEDA */}
              <div style={{marginBottom: '15px'}}>
                <label style={{display: 'block', fontSize: '0.85rem', fontWeight: '500', color: '#475569', marginBottom: '5px'}}>Buscar por título o descripción</label>
                <input
                  type="text"
                  placeholder="Ej: Desarrollador, Diseño..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  style={{...styles.input, marginBottom: 0, padding: '10px', width: '100%'}}
                />
              </div>

              {/* ROW 2: FILTROS */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '12px', alignItems: 'flex-end'}}>
                <div>
                  <label style={{display: 'block', fontSize: '0.85rem', fontWeight: '500', color: '#475569', marginBottom: '5px'}}>Modalidad</label>
                  <select
                    value={filtroModalidad}
                    onChange={(e) => setFiltroModalidad(e.target.value)}
                    style={{...styles.input, marginBottom: 0, padding: '10px'}}
                  >
                    <option value="">Todas</option>
                    <option value="Presencial">Presencial</option>
                    <option value="Remoto">Remoto</option>
                    <option value="Híbrido">Híbrido</option>
                  </select>
                </div>
                <div>
                  <label style={{display: 'block', fontSize: '0.85rem', fontWeight: '500', color: '#475569', marginBottom: '5px'}}>Estado</label>
                  <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                    style={{...styles.input, marginBottom: 0, padding: '10px'}}
                  >
                    <option value="">Todos</option>
                    <option value="Active">Activas</option>
                    <option value="Closed">Cerradas</option>
                  </select>
                </div>
                {(busqueda || filtroModalidad || filtroEstado) && (
                  <button
                    onClick={() => {setBusqueda(''); setFiltroModalidad(''); setFiltroEstado('');}}
                    style={{backgroundColor: '#94a3b8', color: 'white', padding: '10px 16px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '500'}}
                  >
                    Limpiar
                  </button>
                )}
              </div>

              {/* CONTADOR */}
              <div style={{marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <p style={{color: '#64748b', fontSize: '0.9rem', margin: 0}}>
                  <strong>{ofertasFiltradas.length}</strong> de <strong>{ofertas.length}</strong> ofertas
                </p>
              </div>
            </div>

            {cargando ? <p>Cargando...</p> : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Título</th>
                    <th style={styles.th}>Modalidad</th>
                    <th style={styles.th}>Ubicación</th>
                    <th style={styles.th}>Postulantes</th>
                    <th style={styles.th}>Estado</th>
                    <th style={styles.th}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {ofertasFiltradas.map((o) => (
                    <tr key={o._id}>
                      <td style={{...styles.td, color: '#3b82f6', cursor: 'pointer', textDecoration: 'underline'}} onClick={() => fetchPostulantes(o._id)}>
                        {o.title}
                      </td>
                      <td style={styles.td}>{o.modality}</td>
                      <td style={styles.td}>{o.location}</td>
                      <td style={{...styles.td, cursor: 'pointer', color: '#3b82f6', fontWeight: 'bold'}} onClick={() => fetchPostulantes(o._id)}>
                        {o.applicants?.length || 0}
                      </td>
                      <td style={styles.td}>
                        <span style={{color: o.status === 'Active' ? '#198754' : '#ef4444', fontWeight: 'bold'}}>
                          {o.status === 'Active' ? 'Activa' : 'Cerrada'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <button onClick={() => handleEditarOferta(o)} style={{backgroundColor: '#3b82f6', color: 'white', padding: '6px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px', fontSize: '0.85rem'}}>
                          ✏️ Editar
                        </button>
                        <button onClick={() => handleEliminarOferta(o._id)} style={{backgroundColor: '#ef4444', color: 'white', padding: '6px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem'}}>
                          🗑️ Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                  {ofertasFiltradas.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{textAlign: 'center', padding: '20px', color: '#94a3b8'}}>
                        {ofertas.length === 0 ? 'No has publicado ofertas aún.' : 'No hay ofertas que coincidan con los filtros.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* VISTA: POSTULANTES DE UNA OFERTA */}
        {vista === 'postulantes' && ofertaSeleccionada && (
          <section style={styles.card}>
            <button onClick={() => { setOfertaSeleccionada(null); setVista('ofertas'); }} style={{marginBottom: '20px', padding: '10px 15px', backgroundColor: '#94a3b8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer'}}>
              ← Volver a Ofertas
            </button>
            <h2>Postulantes</h2>
            {cargando ? <p>Cargando...</p> : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Nombre</th>
                    <th style={styles.th}>Email</th>
                    <th style={styles.th}>Carrera</th>
                    <th style={styles.th}>Universidad</th>
                    <th style={styles.th}>Estado</th>
                    <th style={styles.th}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {postulantesOferta.map((p) => (
                    <tr key={p._id}>
                      <td style={styles.td}>{p.studentId?.firstName} {p.studentId?.lastName}</td>
                      <td style={styles.td}>{p.studentId?.email}</td>
                      <td style={styles.td}>{p.studentId?.career}</td>
                      <td style={styles.td}>{p.studentId?.university}</td>
                      <td style={styles.td}>
                        <span style={{color: p.status === 'accepted' ? '#198754' : p.status === 'rejected' ? '#dc3545' : '#f59e0b', fontWeight: 'bold'}}>
                          {p.status === 'pending' ? 'Pendiente' : p.status === 'accepted' ? 'Aceptado' : 'Rechazado'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <button
                          onClick={() => window.open(`/curriculum/${p.studentId._id}`, '_blank')}
                          style={{backgroundColor: '#0ea5e9', color: 'white', padding: '6px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px', fontSize: '0.85rem'}}
                        >
                          📄 Ver CV
                        </button>
                        {p.status === 'pending' && (
                          <>
                            <button onClick={() => handleCambiarEstado(p._id, 'accepted')} style={{backgroundColor: '#198754', color: 'white', padding: '6px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px', fontSize: '0.85rem'}}>
                              ✓ Aceptar
                            </button>
                            <button onClick={() => handleCambiarEstado(p._id, 'rejected')} style={{backgroundColor: '#dc3545', color: 'white', padding: '6px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem'}}>
                              ✕ Rechazar
                            </button>
                          </>
                        )}
                        {p.status === 'accepted' && <span style={{color: '#198754', fontWeight: 'bold'}}>✓ Aceptado</span>}
                        {p.status === 'rejected' && <span style={{color: '#dc3545', fontWeight: 'bold'}}>✕ Rechazado</span>}
                      </td>
                    </tr>
                  ))}
                  {postulantesOferta.length === 0 && <tr><td colSpan={6} style={{textAlign: 'center', padding: '20px'}}>No hay postulantes.</td></tr>}
                </tbody>
              </table>
            )}
          </section>
        )}

        {/* MODAL: RETROALIMENTACIÓN */}
        {mostrarFeedback && feedbackEstado && (
          <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000}}>
            <div style={{backgroundColor: 'white', padding: '30px', borderRadius: '12px', maxWidth: '600px', width: '90%', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'}}>
              <h2 style={{marginTop: 0, marginBottom: '20px', color: '#1e293b'}}>
                {feedbackEstado === 'accepted' ? '✅ Aceptar Candidato' : '❌ Rechazar Candidato'}
              </h2>

              <p style={{color: '#475569', marginBottom: '15px'}}>
                <strong style={{color: '#dc3545'}}>* </strong>Selecciona o escribe un mensaje de retroalimentación:
              </p>

              <div style={{backgroundColor: feedbackEstado === 'accepted' ? '#f0f9ff' : '#fef3c7', border: feedbackEstado === 'accepted' ? '1px solid #0ea5e9' : '1px solid #f59e0b', padding: '12px', borderRadius: '6px', marginBottom: '15px'}}>
                <p style={{margin: 0, fontSize: '0.9rem', color: feedbackEstado === 'accepted' ? '#0369a1' : '#92400e'}}>
                  💡 <strong>Tip:</strong> {feedbackEstado === 'accepted'
                    ? 'Especifica cómo te contactarás con el estudiante (correo, teléfono, LinkedIn, etc.) para que esté atento.'
                    : 'Dale retroalimentación constructiva: qué habilidades podría mejorar, qué experiencia le faltó, o qué pueden hacer mejor en futuras oportunidades.'}
                </p>
              </div>

              {/* Mensajes Predefinidos */}
              <div style={{marginBottom: '20px'}}>
                <p style={{fontSize: '0.9rem', color: '#64748b', fontWeight: 'bold', marginBottom: '8px'}}>Opciones predefinidas:</p>
                <div style={{display: 'grid', gridTemplateColumns: '1fr', gap: '8px'}}>
                  {mensajesPredefinidos[feedbackEstado].map((msg, idx) => (
                    <button
                      key={idx}
                      onClick={() => setFeedbackMensaje(msg)}
                      style={{
                        padding: '10px',
                        backgroundColor: feedbackMensaje === msg ? '#dbeafe' : '#f8fafc',
                        border: feedbackMensaje === msg ? '2px solid #3b82f6' : '1px solid #cbd5e1',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '0.9rem',
                        color: '#334155'
                      }}
                    >
                      {msg}
                    </button>
                  ))}
                </div>
              </div>

              <p style={{fontSize: '0.9rem', color: '#64748b', fontWeight: 'bold', marginBottom: '8px'}}>O escribe uno personalizado:</p>
              <textarea
                value={feedbackMensaje}
                onChange={(e) => setFeedbackMensaje(e.target.value)}
                placeholder="Escribe aquí tu mensaje de retroalimentación..."
                style={{width: '100%', padding: '12px', border: feedbackMensaje.trim() === '' ? '2px solid #dc3545' : '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.95rem', minHeight: '80px', boxSizing: 'border-box', fontFamily: 'Arial, sans-serif'}}
              />
              {feedbackMensaje.trim() === '' && (
                <p style={{margin: '8px 0 0 0', fontSize: '0.85rem', color: '#dc3545'}}>⚠️ El mensaje es obligatorio</p>
              )}

              <div style={{display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'flex-end'}}>
                <button
                  onClick={() => setMostrarFeedback(false)}
                  style={{padding: '10px 20px', backgroundColor: '#94a3b8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'}}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleEnviarFeedback}
                  disabled={feedbackMensaje.trim() === ''}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: feedbackMensaje.trim() === '' ? '#9ca3af' : (feedbackEstado === 'accepted' ? '#198754' : '#dc3545'),
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: feedbackMensaje.trim() === '' ? 'not-allowed' : 'pointer',
                    fontWeight: 'bold',
                    opacity: feedbackMensaje.trim() === '' ? 0.6 : 1
                  }}
                >
                  {feedbackEstado === 'accepted' ? '✓ Aceptar' : '✕ Rechazar'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VISTA: MI PERFIL */}
        {vista === 'perfil' && (
          <section style={styles.card}>
            <h2>⚙️ Mi Perfil de Empresa</h2>
            <form onSubmit={handleGuardarPerfil} style={{marginTop: '20px'}}>
              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>🔒 Nombre de la Empresa:</strong>
                <input
                  type="text"
                  value={datosEmpresa.companyName}
                  disabled
                  style={{...styles.input, backgroundColor: '#f3f4f6', color: '#9ca3af', cursor: 'not-allowed', opacity: 0.7}}
                />
              </label>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>🔒 RUT:</strong>
                <input
                  type="text"
                  value={datosEmpresa.companyRUT}
                  disabled
                  style={{...styles.input, backgroundColor: '#f3f4f6', color: '#9ca3af', cursor: 'not-allowed', opacity: 0.7}}
                />
              </label>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>Rubro/Industria:</strong>
                <input
                  type="text"
                  value={datosEmpresa.industry}
                  onChange={(e) => setDatosEmpresa({...datosEmpresa, industry: e.target.value})}
                  required
                  style={styles.input}
                />
              </label>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>Teléfono:</strong>
                <input
                  type="tel"
                  value={datosEmpresa.phone}
                  onChange={(e) => setDatosEmpresa({...datosEmpresa, phone: e.target.value})}
                  placeholder="+56912345678"
                  style={styles.input}
                />
              </label>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>Sitio Web:</strong>
                <input
                  type="url"
                  value={datosEmpresa.website}
                  onChange={(e) => setDatosEmpresa({...datosEmpresa, website: e.target.value})}
                  placeholder="https://www.miempresa.com"
                  style={styles.input}
                />
              </label>

              <label style={{display: 'block', marginBottom: '15px'}}>
                <strong>Descripción de la Empresa:</strong>
                <textarea
                  value={datosEmpresa.description}
                  onChange={(e) => setDatosEmpresa({...datosEmpresa, description: e.target.value})}
                  placeholder="Cuéntanos sobre tu empresa..."
                  style={{...styles.input, height: '100px', fontFamily: 'Arial, sans-serif'}}
                />
              </label>

              <button type="submit" style={styles.btnSubmit}>
                💾 Guardar Cambios
              </button>
            </form>

            <div style={{marginTop: '40px', paddingTop: '20px', borderTop: '2px solid #e2e8f0'}}>
              <p style={{color: '#64748b', fontSize: '0.9rem', marginBottom: '15px'}}>
                <strong>Cuidado:</strong> Esta acción no se puede deshacer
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

      {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
      {mostrarModalEliminar && (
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
            <h3 style={{margin: '0 0 10px 0', color: '#1e293b', fontSize: '1.3rem'}}>Eliminar Oferta</h3>
            <p style={{color: '#64748b', margin: '0 0 25px 0', lineHeight: '1.6'}}>
              ¿Estás seguro de que deseas eliminar esta oferta? Se eliminarán todas las postulaciones pendientes y rechazadas.
            </p>
            <p style={{color: '#ef4444', fontSize: '0.9rem', margin: '0 0 20px 0', fontWeight: '500'}}>
              Esta acción no se puede deshacer.
            </p>
            <div style={{display: 'flex', gap: '12px', justifyContent: 'center'}}>
              <button
                onClick={cancelarEliminar}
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
                onClick={confirmarEliminarOferta}
                style={{
                  padding: '10px 24px',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ef4444'}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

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
              ¿Estás seguro de que deseas eliminar tu cuenta de empresa?
            </p>
            <p style={{color: '#dc2626', fontSize: '0.9rem', margin: '0 0 20px 0', fontWeight: '500'}}>
              Se eliminarán: Tu perfil, todas tus ofertas de práctica y sus postulaciones.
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


// ESTILOS PARA HOMECOMPANY (Igual que HomeStudent pero adaptado)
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
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' },
  card: { backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' },
  form: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', maxWidth: '600px' },
  input: { width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '1rem' },
  btnSubmit: { backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem', marginTop: '10px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px', borderBottom: '2px solid #f1f5f9', color: '#64748b', fontWeight: 'bold' },
  td: { padding: '12px', borderBottom: '1px solid #f1f5f9' }
};

export default HomeCompany;