import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import { validateStudentForm } from '../utils/validations';
import '../styles/Register.css';

function RegisterStudent() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    studentRUT: '',
    email: '',
    password: '',
    passwordConfirm: '',
    phone: '',
    university: '',
    career: '',
    city: ''
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [errorTerminos, setErrorTerminos] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Limpiar error del campo cuando empieza a escribir
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar el formulario completo
    const validation = validateStudentForm(formData);

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    // Validar aceptación de términos (Ley 19.628, Art. 4)
    if (!aceptaTerminos) {
      setErrorTerminos('Debes aceptar los términos y condiciones para continuar.');
      return;
    }

    try {
      await api.post('/api/auth/register-student', formData, { auth: false });
      alert("¡Cuenta de estudiante creada! Ya puedes iniciar sesión.");
      navigate('/login');
    } catch (error) {
      if (error instanceof ApiError) {
        alert(`Error: ${error.message}`);
      } else {
        console.error("ERROR DE CONEXIÓN:", error);
        alert("No se pudo conectar con el servidor. ¿Está encendido?");
      }
    }
  };

  return (
    <>
      <button className="btn-back" onClick={() => navigate(-1)}>← Volver al Inicio</button>
      <div className="register-container">
        <div className="register-box">
        <h2>Registro de Estudiante</h2>
        <p>Crea tu perfil profesional</p>
        
        <form onSubmit={handleSubmit} className="register-form">
          <div>
            <input name="firstName" placeholder="Nombre" onChange={handleChange} value={formData.firstName} required />
            {errors.firstName && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.firstName}</p>}
          </div>

          <div>
            <input name="lastName" placeholder="Apellidos" onChange={handleChange} value={formData.lastName} required />
            {errors.lastName && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.lastName}</p>}
          </div>

          <div>
            <input name="studentRUT" placeholder="RUT (ej: 12.345.678-9)" onChange={handleChange} value={formData.studentRUT} required />
            {errors.studentRUT && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.studentRUT}</p>}
          </div>

          <div>
            <input name="phone" placeholder="Teléfono (+56912345678)" onChange={handleChange} value={formData.phone} required />
            {errors.phone && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.phone}</p>}
          </div>

          <div>
            <input name="university" placeholder="Universidad / Instituto" onChange={handleChange} value={formData.university} required />
            {errors.university && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.university}</p>}
          </div>

          <div>
            <input name="career" placeholder="Carrera" onChange={handleChange} value={formData.career} required />
            {errors.career && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.career}</p>}
          </div>

          <div>
            <input name="city" placeholder="Ciudad" onChange={handleChange} value={formData.city} required />
            {errors.city && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.city}</p>}
          </div>

          <div>
            <input name="email" type="email" placeholder="Correo electrónico" onChange={handleChange} value={formData.email} required />
            {errors.email && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.email}</p>}
          </div>

          <div>
            <input name="password" type="password" placeholder="Contraseña" onChange={handleChange} value={formData.password} required />
            {errors.password && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.password}</p>}
            {!errors.password && <p style={{color: '#94a3b8', fontSize: '0.75rem', margin: '4px 0 0 0'}}>Mínimo 8 caracteres con mayúscula, minúscula y número</p>}
          </div>

          <div>
            <input name="passwordConfirm" type="password" placeholder="Confirma tu contraseña" onChange={handleChange} value={formData.passwordConfirm} required />
            {errors.passwordConfirm && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.passwordConfirm}</p>}
          </div>

          {/* TÉRMINOS Y CONDICIONES — Ley 19.628 Art. 4 (consentimiento expreso) */}
          <div className="terms-check">
            <div className="terms-check-row">
              <input
                type="checkbox"
                id="terminos-student"
                checked={aceptaTerminos}
                onChange={(e) => { setAceptaTerminos(e.target.checked); setErrorTerminos(''); }}
              />
              <label htmlFor="terminos-student">
                He leído y acepto los <strong>Términos y Condiciones</strong>. Autorizo el
                tratamiento de mis datos personales (nombre, RUT, contacto y trayectoria académica)
                con la finalidad exclusiva de gestionar postulaciones a prácticas profesionales,
                conforme a la <strong>Ley N°19.628</strong> sobre Protección de la Vida Privada.
                Entiendo que puedo solicitar acceso, corrección o eliminación de mis datos en
                cualquier momento.
              </label>
            </div>
            {errorTerminos && <p className="error-terminos">{errorTerminos}</p>}
          </div>

          <button type="submit" className="btn-register">Crear mi cuenta</button>
        </form>

          <div className="back-link">
            <Link to="/login">¿Ya tienes cuenta? Inicia sesión aquí</Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default RegisterStudent;
