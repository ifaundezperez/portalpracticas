import mongoose, { Schema, Document, model } from 'mongoose';

export interface IApplication extends Document {
  offerId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  status: 'pending' | 'accepted' | 'rejected';
  feedbackMessage?: string;
  createdAt: Date;
}

const applicationSchema = new Schema<IApplication>({
  // Oferta
  offerId: {
    type: Schema.Types.ObjectId,
    ref: 'Offer', 
    required: [true, 'El ID de la oferta es obligatorio']
  },
  // Estudiante
  studentId: {
    type: Schema.Types.ObjectId,
    ref: 'Student',
    required: [true, 'El ID del estudiante es obligatorio']
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  feedbackMessage: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Application = model<IApplication>('Application', applicationSchema);
export default Application;