import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthPayload {
  id: string;
  role: 'student' | 'company';
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

// Verifica que venga un JWT válido en el header Authorization: Bearer <token>
export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No autorizado: falta el token de acceso' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key') as AuthPayload;
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'No autorizado: token inválido o expirado' });
  }
};

// Exige que el usuario autenticado tenga un rol específico ('student' | 'company')
export const requireRole = (role: 'student' | 'company') => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: 'Acceso prohibido: no tienes permisos para esta acción' });
    }
    next();
  };
};

// Exige que el :param de la ruta coincida con el id del usuario autenticado
// (evita que un usuario modifique/lea datos de otro usando su ID en la URL)
export const requireSelf = (paramName: string = 'id') => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.id !== req.params[paramName]) {
      return res.status(403).json({ message: 'Acceso prohibido: no puedes modificar datos de otra cuenta' });
    }
    next();
  };
};
