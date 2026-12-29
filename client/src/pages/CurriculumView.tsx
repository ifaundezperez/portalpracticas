import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import '../styles/Curriculum.css';

function CurriculumView() {
  const { id } = useParams();
  const [estudiante, setEstudiante] = useState<any>(null);

  useEffect(() => {
    // Vista pública (link compartible), no requiere sesión
    api.get(`/api/auth/student/${id}`, { auth: false })
      .then(data => setEstudiante(data))
      .catch(err => console.error("Error:", err));
  }, [id]);

  if (!estudiante) return <p style={{textAlign: 'center', marginTop: '50px'}}>Cargando perfil profesional...</p>;

  return (
    <div style={{position: 'relative'}}>
      <button onClick={() => window.print()} className="cv-print-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </svg>
        Imprimir currículum
      </button>
      <div style={styles.container}>

      <header style={styles.header}>
        <h1 style={styles.name}>{estudiante.firstName + ' ' + estudiante.lastName}</h1>
        <p style={styles.subtitle}>{estudiante.career} | {estudiante.university}</p>
        <div style={{display: 'flex', gap: '20px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e2e8f0'}}>
          <span style={{fontSize: '0.9rem', color: '#1e293b', fontWeight: 500}}>{estudiante.email}</span>
          {estudiante.phone && <span style={{fontSize: '0.9rem', color: '#1e293b', fontWeight: 500}}>{estudiante.phone}</span>}
        </div>
      </header>

      {/* Requisitos de práctica separados por "," */}
      <section style={{...styles.section, marginBottom: '30px', paddingBottom: '20px', borderBottom: '2px solid #e2e8f0'}}>
        <h3 style={{...styles.sectionTitle, borderBottom: 'none', marginBottom: '12px', fontSize: '0.85rem'}}>REQUISITOS DE PRÁCTICA</h3>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px'}}>
          <div>
            <p style={{fontSize: '0.75rem', color: '#94a3b8', margin: '0 0 4px 0', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.5px'}}>Horas</p>
            <p style={{fontSize: '1.8rem', fontWeight: 'bold', color: '#1e293b', margin: 0}}>
              {estudiante.requiredHours || '0'} <span style={{fontSize: '0.9rem', fontWeight: 'normal'}}>hrs</span>
            </p>
          </div>
          <div>
            <p style={{fontSize: '0.75rem', color: '#94a3b8', margin: '0 0 4px 0', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.5px'}}>Seguro Universidad</p>
            <p style={{fontSize: '1.4rem', fontWeight: 'bold', color: estudiante.hasUniversityInsurance ? '#10b981' : '#ef4444', margin: 0}}>
              {estudiante.hasUniversityInsurance ? '✓ Sí' : '✗ No'}
            </p>
          </div>
        </div>
      </section>

      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>RESUMEN PROFESIONAL</h3>
        <p style={styles.text}>{estudiante.summary ?? "Sin resumen especificado."}</p>
      </section>

      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>HABILIDADES TÉCNICAS</h3>
        <div style={styles.tags}>
          {estudiante.skills && estudiante.skills.length > 0 ? (
            estudiante.skills.map((h: string, i: number) => (
              <span key={i} style={styles.tag}>{h}</span>
            ))
          ) : (
            <p style={styles.text}>No se han registrado habilidades.</p>
          )}
        </div>
      </section>

      {/* Experiencia y voluntariados */}
      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>EXPERIENCIA Y VOLUNTARIADO</h3>
        {estudiante.experience?.length > 0 ? (
          estudiante.experience.map((exp: string, i: number) => (
            <p key={i} style={styles.listItem}>• {exp}</p>
          ))
        ) : <p style={styles.text}>No se han registrado experiencias.</p>}
      </section>

      <section style={styles.section}>
        <h3 style={styles.sectionTitle}>PROYECTOS DESTACADOS</h3>
        {estudiante.projects?.length > 0 ? (
          estudiante.projects.map((proj: string, i: number) => (
            <div key={i} style={styles.projectCard}>{proj}</div>
          ))
        ) : <p style={styles.text}>No se han registrado proyectos.</p>}
      </section>
      </div>
    </div>
  );
}


const styles: { [key: string]: React.CSSProperties } = {
  container: { maxWidth: '800px', margin: '20px auto', padding: '40px', backgroundColor: 'white', border: '1px solid #eee' },
  header: { borderBottom: '3px solid #3b82f6', paddingBottom: '20px', marginBottom: '30px' },
  name: { fontSize: '2.2rem', margin: 0, color: '#1e293b' },
  subtitle: { fontSize: '1.1rem', color: '#64748b', margin: '5px 0' },
  contact: { fontSize: '0.9rem', color: '#475569' },
  section: { marginBottom: '25px' },
  sectionTitle: { borderBottom: '2px solid #3b82f6', paddingBottom: '8px', marginBottom: '15px', marginTop: '20px', fontSize: '0.95rem', fontWeight: 'bold', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.5px' },
  text: { fontSize: '0.95rem', lineHeight: '1.5', color: '#334155' },
  tags: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  tag: { backgroundColor: '#f1f5f9', padding: '4px 10px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' },
  listItem: { fontSize: '0.95rem', margin: '5px 0', color: '#334155' },
  projectCard: { borderLeft: '4px solid #3b82f6', backgroundColor: '#f8fafc', padding: '10px', marginBottom: '10px', fontSize: '0.95rem' }
};

export default CurriculumView;