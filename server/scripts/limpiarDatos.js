import mongoose from 'mongoose';
import Application from '../src/models/Application.ts';

// Conexión a MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/portal_practicas';

async function limpiarDatos() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado a MongoDB');

    // Borrar todas las postulaciones (applications)
    const resultado = await Application.deleteMany({});
    console.log(`🗑️ Se eliminaron ${resultado.deletedCount} postulaciones`);

    console.log('✅ Base de datos limpiada correctamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al limpiar:', error);
    process.exit(1);
  }
}

limpiarDatos();
