# Portal de Prácticas

Aplicación web para conectar estudiantes y empresas en torno a ofertas de práctica y sus postulaciones.

## Tecnologías

- **Frontend (`client`):** React 19, TypeScript, Vite, React Router y Recharts
- **Backend (`server`):** Node.js, Express 5, TypeScript, Mongoose, JSON Web Tokens y bcryptjs
- **Base de datos:** MongoDB

## Requisitos

- Node.js 20.19 o superior en la rama 20, o 22.12 o superior
- MongoDB en ejecución (por defecto en `localhost:27017`)

## Instalación

```bash
git clone https://github.com/ifaundezperez/portalpracticas.git
cd portalpracticas

cd server
npm install

cd ../client
npm install
```

## Configuración

Los archivos `.env` no están incluidos en el repositorio.

Crea el archivo `server/.env`:

```env
MONGO_URI=mongodb://localhost:27017/portal_practicas
JWT_SECRET=reemplaza_por_una_clave_larga_y_aleatoria
PORT=5000
```

- `MONGO_URI`: dirección de la base de datos (obligatoria).
- `JWT_SECRET`: clave para firmar las sesiones. Define siempre una propia.
- `PORT`: puerto del servidor (opcional, por defecto 5000). Si lo cambias, ajusta también la dirección que usa el cliente.

El cliente usa `http://localhost:5000` por defecto. Para apuntar a otro servidor, define en `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

## Ejecución en desarrollo

Con MongoDB encendido, usa dos terminales.

Servidor (http://localhost:5000):

```bash
cd server
npm run dev
```

Cliente:

```bash
cd client
npm run dev
```

Abre la dirección que muestre Vite, normalmente http://localhost:5173.
