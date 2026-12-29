import { Router, Request, Response } from 'express';
import Student from '../models/Student.js';
import Company from '../models/Company.js';
import Application from '../models/Application.js';
import Offer from '../models/Offer.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validateStudentRegistration, validateCompanyRegistration, validateStudentProfile } from '../utils/validations.js';
import { verifyToken, requireRole, requireSelf } from '../middleware/auth.js';

const router = Router();

// --- REGISTRO DE ESTUDIANTE ---
router.post('/register-student', async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, studentRUT, email, password, phone, university, career, city } = req.body;

    // Validar datos
    const validation = validateStudentRegistration({
      firstName,
      lastName,
      studentRUT,
      email,
      password,
      phone,
      university,
      career,
      city
    });

    if (!validation.valid) {
      return res.status(400).json({ 
        message: 'Validación fallida', 
        errors: validation.errors 
      });
    }

    const existingStudent = await Student.findOne({ $or: [{ email }, { studentRUT }] });
    if (existingStudent) {
      return res.status(400).json({ message: 'El correo o RUT ya está registrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newStudent = new Student({
      firstName,
      lastName,
      studentRUT,
      email,
      password: hashedPassword,
      phone,
      university,
      career,
      city
    });

    await newStudent.save();
    res.status(201).json({ message: 'Estudiante registrado con éxito' });
  } catch (error) {
    console.error('Error en register-student:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// --- REGISTRO DE EMPRESA ---
router.post('/register-company', async (req: Request, res: Response) => {
  try {
    const { companyName, companyRUT, industry, email, password, phone } = req.body;

    // Validar datos
    const validation = validateCompanyRegistration({
      companyName,
      companyRUT,
      email,
      industry,
      phone,
      password
    });

    if (!validation.valid) {
      return res.status(400).json({ 
        message: 'Validación fallida', 
        errors: validation.errors 
      });
    }

    const existingCompany = await Company.findOne({ $or: [{ email }, { companyRUT }] });
    if (existingCompany) {
      return res.status(400).json({ message: 'El correo corporativo o RUT de empresa ya está registrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newCompany = new Company({
      companyName,
      companyRUT,
      industry,
      email,
      phone,
      password: hashedPassword
    });

    await newCompany.save();
    res.status(201).json({ message: 'Empresa registrada con éxito' });
  } catch (error) {
    console.error('Error en register-company:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// --- LOGIN DE ESTUDIANTE ---
router.post('/login-student', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(401).json({ message: 'Correo o contraseña incorrectos' });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Correo o contraseña incorrectos' });
    }

    const token = jwt.sign(
      { id: student._id, role: 'student' },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '4h' }
    );

    res.json({ token, user: { id: student._id, firstName: student.firstName, role: 'student' } });
  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor' });
  }
});

// --- LOGIN DE EMPRESA ---
router.post('/login-company', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const company = await Company.findOne({ email });
    if (!company) {
      return res.status(401).json({ message: 'Correo o contraseña corporativo incorrectos' });
    }

    const isMatch = await bcrypt.compare(password, company.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Correo o contraseña corporativo incorrectos' });
    }

    const token = jwt.sign(
      { id: company._id, role: 'company' },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '4h' }
    );

    res.json({ token, user: { id: company._id, companyName: company.companyName, role: 'company' } });
  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor' });
  }
});

// --- OBTENER PERFIL DE ESTUDIANTE ---
router.get('/student/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const student = await Student.findById(id).select('-password'); 

    if (!student) {
      return res.status(404).json({ message: 'Estudiante no encontrado' });
    }

    res.json(student);
  } catch (error) {
    console.error("Error al buscar estudiante:", error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// --- ACTUALIZAR PERFIL PROFESIONAL (CV) ---
router.put('/update-profile/:id', verifyToken, requireRole('student'), requireSelf('id'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { summary, skills, experience, projects, startDate, endDate, requiredHours, hasUniversityInsurance, phone } = req.body;

    // Validar datos del perfil
    const validation = validateStudentProfile({
      summary,
      skills,
      experience,
      projects,
      startDate,
      endDate,
      requiredHours,
      hasUniversityInsurance
    });

    if (!validation.valid) {
      return res.status(400).json({
        message: 'Validación fallida',
        errors: validation.errors
      });
    }

    // Actualizamos el documento con todos los campos profesionales
    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      {
        summary,
        skills,
        experience,
        projects,
        startDate,
        endDate,
        requiredHours,
        hasUniversityInsurance,
        phone
      },
      { new: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: "Estudiante no encontrado" });
    }

    res.json({ message: "Perfil actualizado exitosamente", updatedStudent });
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    res.status(500).json({ message: "Error al procesar la actualización" });
  }
});

// --- GET: Obtener datos de una empresa específica ---
router.get('/company/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const company = await Company.findById(id).select('-password');
    if (!company) {
      return res.status(404).json({ message: "Empresa no encontrada" });
    }

    res.json(company);
  } catch (error) {
    console.error('Error al obtener empresa:', error);
    res.status(500).json({ message: "Error al obtener datos de la empresa" });
  }
});

// --- ACTUALIZAR PERFIL DE EMPRESA ---
router.put('/update-company-profile/:id', verifyToken, requireRole('company'), requireSelf('id'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyName, companyRUT, industry, phone, website, description } = req.body;

    // Validar que no haya otro RUT igual (si cambió)
    if (companyRUT) {
      const existingCompany = await Company.findOne({ companyRUT, _id: { $ne: id } });
      if (existingCompany) {
        return res.status(400).json({ message: 'El RUT ya está registrado en otra empresa' });
      }
    }

    const updatedCompany = await Company.findByIdAndUpdate(
      id,
      {
        companyName,
        companyRUT,
        industry,
        phone,
        website,
        description
      },
      { new: true }
    );

    if (!updatedCompany) {
      return res.status(404).json({ message: "Empresa no encontrada" });
    }

    res.json({ message: "Perfil de empresa actualizado exitosamente", updatedCompany });
  } catch (error) {
    console.error("Error al actualizar perfil de empresa:", error);
    res.status(500).json({ message: "Error al procesar la actualización" });
  }
});

// --- ELIMINAR CUENTA DE ESTUDIANTE ---
router.delete('/delete-student/:id', verifyToken, requireRole('student'), requireSelf('id'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Eliminar todas las postulaciones del estudiante
    const resultadoPostulaciones = await Application.deleteMany({ studentId: id });

    // Eliminar la cuenta del estudiante
    const estudiante = await Student.findByIdAndDelete(id);

    if (!estudiante) {
      return res.status(404).json({ message: 'Estudiante no encontrado' });
    }

    res.json({
      message: '✅ Cuenta de estudiante eliminada exitosamente',
      postulacionesEliminadas: resultadoPostulaciones.deletedCount
    });
  } catch (error) {
    console.error('Error al eliminar estudiante:', error);
    res.status(500).json({ message: 'Error al eliminar la cuenta' });
  }
});

// --- ELIMINAR CUENTA DE EMPRESA ---
router.delete('/delete-company/:id', verifyToken, requireRole('company'), requireSelf('id'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Obtener todas las ofertas de la empresa
    const ofertas = await Offer.find({ companyId: id });
    const ofertaIds = ofertas.map(o => o._id);

    // Eliminar todas las postulaciones relacionadas a esas ofertas
    const resultadoPostulaciones = await Application.deleteMany({ offerId: { $in: ofertaIds } });

    // Eliminar todas las ofertas de la empresa
    const resultadoOfertas = await Offer.deleteMany({ companyId: id });

    // Eliminar la cuenta de la empresa
    const empresa = await Company.findByIdAndDelete(id);

    if (!empresa) {
      return res.status(404).json({ message: 'Empresa no encontrada' });
    }

    res.json({
      message: '✅ Cuenta de empresa eliminada exitosamente',
      ofertasEliminadas: resultadoOfertas.deletedCount,
      postulacionesEliminadas: resultadoPostulaciones.deletedCount
    });
  } catch (error) {
    console.error('Error al eliminar empresa:', error);
    res.status(500).json({ message: 'Error al eliminar la cuenta' });
  }
});

export default router;
