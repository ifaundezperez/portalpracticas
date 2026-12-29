import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import { validateCompanyForm } from '../utils/validations';
import '../styles/Register.css';

function RegisterCompany() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    companyName: '',
    companyRUT: '',
    industry: '',
    email: '',
    phone: '',
    password: '',
    passwordConfirm: ''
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
    const validation = validateCompanyForm({
      companyName: formData.companyName,
      companyRUT: formData.companyRUT,
      email: formData.email,
      industry: formData.industry,
      phone: formData.phone,
      password: formData.password,
      passwordConfirm: formData.passwordConfirm
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    // Validar aceptación de términos (Ley 19.628, Art. 4)
    if (!aceptaTerminos) {
      setErrorTerminos('Debes aceptar los términos y condiciones para continuar.');
      return;
    }

    // No enviar passwordConfirm al servidor
    const datosAEnviar = {
      companyName: formData.companyName,
      companyRUT: formData.companyRUT,
      industry: formData.industry,
      email: formData.email,
      phone: formData.phone,
      password: formData.password
    };

    try {
      await api.post('/api/auth/register-company', datosAEnviar, { auth: false });
      alert("¡Cuenta de empresa creada con éxito!");
      navigate('/login');
    } catch (error) {
      if (error instanceof ApiError) {
        alert(`Error: ${error.message}`);
      } else {
        console.error("❌ ERROR DE CONEXIÓN:", error);
        alert("No se pudo conectar con el servidor. ¿Está encendido?");
      }
    }
  };

  return (
    <>
      <button className="btn-back" onClick={() => navigate(-1)}>← Volver al Inicio</button>
      <div className="register-container">
        <div className="register-box">
          <h2>Registro Empresa</h2>
        <p>Encuentra el mejor talento y publica tus ofertas de práctica.</p>
        
        <form onSubmit={handleSubmit} className="register-form">
          <div>
            <input
              name="companyName"
              placeholder="Nombre de la Empresa"
              onChange={handleChange}
              value={formData.companyName}
              required
            />
            {errors.companyName && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.companyName}</p>}
          </div>

          <div>
            <input
              name="companyRUT"
              placeholder="RUT Empresa (ej: 12.345.678-9)"
              onChange={handleChange}
              value={formData.companyRUT}
              required
            />
            {errors.companyRUT && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.companyRUT}</p>}
          </div>

          <div>
            <input
              name="industry"
              placeholder="Rubro (TI, Minería, etc.)"
              onChange={handleChange}
              value={formData.industry}
              required
            />
            {errors.industry && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.industry}</p>}
          </div>

          <div>
            <input
              name="email"
              type="email"
              placeholder="Correo Corporativo"
              onChange={handleChange}
              value={formData.email}
              required
            />
            {errors.email && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.email}</p>}
          </div>

          <div>
            <input
              name="phone"
              placeholder="Teléfono (+56912345678)"
              onChange={handleChange}
              value={formData.phone}
              required
            />
            {errors.phone && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.phone}</p>}
          </div>

          <div>
            <input
              name="password"
              type="password"
              placeholder="Contraseña (Min 8: mayúscula, minúscula, número)"
              onChange={handleChange}
              value={formData.password}
              required
            />
            {errors.password && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.password}</p>}
          </div>

          <div>
            <input
              name="passwordConfirm"
              type="password"
              placeholder="Confirma tu contraseña"
              onChange={handleChange}
              value={formData.passwordConfirm}
              required
            />
            {errors.passwordConfirm && <p style={{color: '#dc2626', fontSize: '0.85rem', margin: '4px 0 0 0'}}>{errors.passwordConfirm}</p>}
          </div>

          {/* TÉRMINOS Y CONDICIONES — Ley 19.628 Art. 4 (consentimiento expreso) */}
          <div className="terms-check">
            <div className="terms-check-row">
              <input
                type="checkbox"
                id="terminos-company"
                checked={aceptaTerminos}
                onChange={(e) => { setAceptaTerminos(e.target.checked); setErrorTerminos(''); }}
              />
              <label htmlFor="terminos-company">
                He leído y acepto los <strong>Términos y Condiciones</strong>. Autorizo el
                tratamiento de los datos corporativos (nombre, RUT empresa e información de contacto)
                con la finalidad exclusiva de publicar ofertas de práctica en la plataforma,
                conforme a la <strong>Ley N°19.628</strong> sobre Protección de la Vida Privada.
                Entiendo que puedo solicitar acceso, corrección o eliminación de estos datos en
                cualquier momento.
              </label>
            </div>
            {errorTerminos && <p className="error-terminos">{errorTerminos}</p>}
          </div>

          <button type="submit" className="btn-register">
            Crear Cuenta Empresa
          </button>
        </form>

          <div className="back-link">
            <Link to="/login">¿Ya tienes cuenta? Inicia sesión aquí</Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default RegisterCompany;
