import { Navigate, useLocation } from 'react-router-dom';

interface ProtectedRouteProps {
  children: JSX.Element;
  allowedRole: 'student' | 'company';
}

const ProtectedRoute = ({ children, allowedRole }: ProtectedRouteProps) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');

  // Si no hay token, no está logueado
  if (!token) {
    console.warn("Acceso denegado: Token ausente.");
    return <Navigate to="/login" replace />;
  }

  // Validación de rol (case insensitive, para que no importe si en la DB dice "Student" o "student")
  if (userRole?.toLowerCase() !== allowedRole.toLowerCase()) {
    console.error(`Acceso denegado: Rol ${userRole} no coincide con ${allowedRole}`);
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;