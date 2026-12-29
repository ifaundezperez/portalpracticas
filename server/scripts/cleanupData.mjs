import mongoose from 'mongoose';

// Conexión a MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/portal_practicas';

async function cleanupData() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Borrar todas las postulaciones (applications)
    const { deletedCount } = await mongoose.connection.collection('applications').deleteMany({});
    console.log(`🗑️ Deleted ${deletedCount} applications`);

    console.log('✅ Database cleaned successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error cleaning database:', error);
    process.exit(1);
  }
}

cleanupData();
