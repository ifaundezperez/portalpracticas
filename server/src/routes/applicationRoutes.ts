import { Router, Request, Response } from 'express';
import Application from '../models/Application.js';
import Offer from '../models/Offer.js';
import { verifyToken, requireRole, requireSelf, AuthRequest } from '../middleware/auth.js';

const router = Router();

//GET: Obtener postulaciones de un estudiante específico
// Requisito funcional: Trazabilidad de procesos para el alumno
router.get('/student/:studentId', verifyToken, requireRole('student'), requireSelf('studentId'), async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;

    const applications = await Application.find({ studentId })
      .populate({
        path: 'offerId',
        populate: { path: 'companyId', select: 'companyName' }
      })
      .sort({ createdAt: -1 }); 

    res.json(applications);
  } catch (error) {
    console.error('❌ Error al obtener postulaciones:', error);
    res.status(500).json({ message: 'Error al obtener el historial de postulaciones' });
  }
});

//POST: Crear una nueva postulación
router.post('/apply', verifyToken, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const { offerId } = req.body;
    // El postulante es siempre el usuario autenticado, nunca lo que venga en el body
    const studentId = req.user!.id;

    // Validación de datos de entrada
    if (!offerId || !studentId) {
      return res.status(400).json({ message: 'Información incompleta para postular' });
    }

    // Evitar duplicados
    const existente = await Application.findOne({ offerId, studentId });
    if (existente) {
      return res.status(400).json({ message: 'Ya has postulado a esta oferta de práctica' });
    }

    // Crear la postulación
    console.log('Postulación recibida:', { offerId, studentId });
    const nuevaPostulacion = new Application({
      offerId,
      studentId,
      status: 'pending'
    });
    console.log('Guardando postulación:', nuevaPostulacion);

    await nuevaPostulacion.save();

    // Agregar el estudiante al array de postulantes de la oferta
    await Offer.findByIdAndUpdate(
      offerId,
      { $push: { applicants: studentId } },
      { new: true }
    );

    res.status(201).json({ message: 'Postulación enviada con éxito' });
  } catch (error: any) {
    console.error('🔥 Error al procesar postulación:', error.message);
    res.status(500).json({ message: 'Error interno al procesar la postulación' });
  }
});

//GET: Obtener todas las postulaciones de una empresa (para dashboard)
router.get('/company/:companyId', verifyToken, requireRole('company'), requireSelf('companyId'), async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;

    const ofertas = await Offer.find({ companyId }).select('_id');
    const ofertaIds = ofertas.map(o => o._id);

    const applications = await Application.find({ offerId: { $in: ofertaIds } })
      .populate({
        path: 'studentId',
        select: 'firstName lastName email'
      })
      .populate({
        path: 'offerId',
        select: 'title'
      })
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Error al obtener postulaciones de empresa:', error);
    res.status(500).json({ message: 'Error al obtener postulaciones' });
  }
});

//GET: Obtener postulantes de una oferta específica
router.get('/offer/:offerId', verifyToken, requireRole('company'), async (req: AuthRequest, res: Response) => {
  try {
    const { offerId } = req.params;
    console.log('🔍 Buscando postulantes para offerId:', offerId);

    // Solo la empresa dueña de la oferta puede ver sus postulantes
    const oferta = await Offer.findById(offerId).select('companyId');
    if (!oferta) {
      return res.status(404).json({ message: 'Oferta no encontrada' });
    }
    if (oferta.companyId.toString() !== req.user!.id) {
      return res.status(403).json({ message: 'Acceso prohibido: esta oferta no te pertenece' });
    }

    const postulantes = await Application.find({ offerId })
      .populate({
        path: 'studentId',
        select: 'firstName lastName email career university'
      })
      .sort({ createdAt: -1 });

    console.log(`✅ Se encontraron ${postulantes.length} postulantes para offerId: ${offerId}`);
    res.json(postulantes);
  } catch (error) {
    console.error('Error al obtener postulantes:', error);
    res.status(500).json({ message: 'Error al obtener postulantes de la oferta' });
  }
});

//PATCH: Actualizar el estado de una postulación
router.patch('/:id/status', verifyToken, requireRole('company'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { nuevoEstado, feedbackMessage } = req.body;

    // Solo la empresa dueña de la oferta asociada puede cambiar el estado de la postulación
    const postulacionExistente = await Application.findById(id).select('offerId');
    if (!postulacionExistente) {
      return res.status(404).json({ message: 'Postulación no encontrada' });
    }

    const oferta = await Offer.findById(postulacionExistente.offerId).select('companyId');
    if (!oferta || oferta.companyId.toString() !== req.user!.id) {
      return res.status(403).json({ message: 'Acceso prohibido: esta postulación no corresponde a tus ofertas' });
    }

    const postulacion = await Application.findByIdAndUpdate(
      id,
      {
        status: nuevoEstado,
        ...(feedbackMessage && { feedbackMessage })
      },
      { new: true }
    );

    if (!postulacion) {
      return res.status(404).json({ message: 'Postulación no encontrada' });
    }

    res.json({
      message: `Estado actualizado a: ${nuevoEstado}`,
      postulacion
    });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(500).json({ message: 'Error al actualizar el estado de la postulación' });
  }
});

export default router;