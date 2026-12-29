import mongoose, { Schema, Document, model } from 'mongoose';


export interface IOffer extends Document {
  title: string;
  description: string;
  companyId: mongoose.Types.ObjectId; // Referencia a la colección de Empresas
  requirements: string[];
  salary: string; 
  modality: 'Presencial' | 'Remoto' | 'Híbrido';
  location: string;
  status: 'Active' | 'Closed';
  applicants: mongoose.Types.ObjectId[]; // Referencia a la colección de Estudiantes
  createdAt: Date;
  updatedAt: Date;
}


const offerSchema = new Schema<IOffer>({
  title: {
    type: String,
    required: [true, 'El título de la oferta es obligatorio'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'La descripción es obligatoria']
  },
  
  companyId: {
    type: Schema.Types.ObjectId,
    ref: 'Company', 
    required: true
  },
  requirements: [{
    type: String 
  }],
  salary: {
    type: String,
    default: 'A convenir'
  },
  modality: {
    type: String,
    enum: ['Presencial', 'Remoto', 'Híbrido'],
    default: 'Presencial'
  },
  location: {
    type: String,
    required: [true, 'La ubicación es obligatoria']
  },
  status: {
    type: String,
    enum: ['Active', 'Closed'],
    default: 'Active'
  },
  //Postulantes
  applicants: [{
    type: Schema.Types.ObjectId,
    ref: 'Student'
  }]
}, { 
  timestamps: true 
});

const Offer = model<IOffer>('Offer', offerSchema);
export default Offer;