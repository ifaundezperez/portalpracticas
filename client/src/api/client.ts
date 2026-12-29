import { API_URL } from '../config';

// Error tipado que conserva el status HTTP y el cuerpo de la respuesta,
// para que cada pantalla pueda mostrar el mensaje que vino del backend.
export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

interface ApiOptions extends RequestInit {
  // Si es false, no se adjunta el token guardado en localStorage (login/registro)
  auth?: boolean;
}

// Cliente fetch centralizado:
// - arma la URL completa con API_URL
// - adjunta el Authorization: Bearer <token> automáticamente
// - parsea JSON y lanza ApiError con el mensaje del backend si la respuesta no es ok
// - si el backend responde 401 (token vencido o inválido), limpia la sesión y manda a /login
export async function apiFetch<T = any>(path: string, options: ApiOptions = {}): Promise<T> {
  const { auth = true, headers, ...rest } = options;

  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string> | undefined)
  };

  if (auth) {
    const token = localStorage.getItem('token');
    if (token) {
      finalHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: finalHeaders
  });

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    // Respuesta sin cuerpo JSON (poco común, pero no debe romper el flujo)
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      localStorage.clear();
      window.location.href = '/login';
    }
    throw new ApiError(data?.message || 'Error en la solicitud', response.status, data);
  }

  return data as T;
}

// Atajos por método HTTP para no repetir { method, body: JSON.stringify(...) } en cada pantalla
export const api = {
  get: <T = any>(path: string, options?: ApiOptions) =>
    apiFetch<T>(path, { ...options, method: 'GET' }),

  post: <T = any>(path: string, body?: unknown, options?: ApiOptions) =>
    apiFetch<T>(path, { ...options, method: 'POST', body: JSON.stringify(body ?? {}) }),

  put: <T = any>(path: string, body?: unknown, options?: ApiOptions) =>
    apiFetch<T>(path, { ...options, method: 'PUT', body: JSON.stringify(body ?? {}) }),

  patch: <T = any>(path: string, body?: unknown, options?: ApiOptions) =>
    apiFetch<T>(path, { ...options, method: 'PATCH', body: JSON.stringify(body ?? {}) }),

  delete: <T = any>(path: string, options?: ApiOptions) =>
    apiFetch<T>(path, { ...options, method: 'DELETE' })
};
