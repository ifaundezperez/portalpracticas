import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import '../styles/Login.css';

function Login() {
  const navigate = useNavigate();

  // Estados para Estudiantes
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPass, setStudentPass] = useState('');

  // Estados para Empresas
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyPass, setCompanyPass] = useState('');

  // Manejador Login Estudiante
  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await api.post('/api/auth/login-student', { email: studentEmail, password: studentPass }, { auth: false });

      localStorage.setItem('token', data.token);
      localStorage.setItem('role', 'student');
      localStorage.setItem('userName', data.user.firstName);
      localStorage.setItem('userId', data.user.id); // Guardamos el ID del estudiante
      alert('Inicio de sesión exitoso');
      navigate('/home-student');
    } catch (error) {
      alert(error instanceof ApiError ? error.message : "Error de conexión con el servidor");
    }
  };

  // Manejador Login Empresa
  const handleCompanyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await api.post('/api/auth/login-company', { email: companyEmail, password: companyPass }, { auth: false });

      localStorage.setItem('token', data.token);
      localStorage.setItem('role', 'company');
      localStorage.setItem('userName', data.user.companyName);
      localStorage.setItem('userId', data.user.id);

      alert('Inicio de sesión exitoso');
      navigate('/home-company');
    } catch (error) {
      alert(error instanceof ApiError ? error.message : "Error de conexión con el servidor");
    }
  };

  return (
    <div className="login-split-container">
      
      <button className="btn-back-home" onClick={() => navigate('/')}>
        ← Volver al Inicio
      </button>

      {/* LADO IZQUIERDO: ESTUDIANTES */}
      <div className="login-side student-side">
        <form className="login-box" onSubmit={handleStudentLogin}>
          <h2>Acceso Estudiantes</h2>
          <p>Usa tu correo electrónico</p>
          <input 
            type="email" 
            placeholder="ejemplo@correo.cl" 
            value={studentEmail}
            onChange={(e) => setStudentEmail(e.target.value)}
            required 
          />
          <input 
            type="password" 
            placeholder="Contraseña" 
            value={studentPass}
            onChange={(e) => setStudentPass(e.target.value)}
            required 
          />
          <button type="submit" className="btn-student">Entrar como Estudiante</button>
          
          <div className="register-text">
            ¿No tienes cuenta? <br />
            <Link to="/register-student">Regístrate como Estudiante</Link>
          </div>
        </form>
      </div>

      {/* LADO DERECHO: EMPRESAS */}
      <div className="login-side company-side">
        <form className="login-box" onSubmit={handleCompanyLogin}>
          <h2>Acceso Empresas</h2>
          <p>Publica vacantes de práctica</p>
          <input 
            type="email" 
            placeholder="correo@empresa.com" 
            value={companyEmail}
            onChange={(e) => setCompanyEmail(e.target.value)}
            required 
          />
          <input 
            type="password" 
            placeholder="Contraseña" 
            value={companyPass}
            onChange={(e) => setCompanyPass(e.target.value)}
            required 
          />
          <button type="submit" className="btn-company">Entrar como Empresa</button>
          
          <div className="register-text">
            ¿Buscas talento? <br />
            <Link to="/register-company">Regístrate como Empresa</Link>
          </div>
        </form>
      </div>

    </div>
  );
}

export default Login;