/**
 * Validaciones para formularios de registro - ADAPTADAS A LA ESTRUCTURA ACTUAL
 */

// Función auxiliar: Validar RUT chileno con módulo 11
const calculateRUTVerifier = (rut: string): string => {
  const digits = rut.replace(/\D/g, '');
  const rutWithoutVerifier = digits.slice(0, -1);
  
  let sum = 0;
  let multiplier = 2;
  
  for (let i = rutWithoutVerifier.length - 1; i >= 0; i--) {
    sum += parseInt(rutWithoutVerifier[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  
  const verifier = 11 - (sum % 11);
  
  if (verifier === 11) return '0';
  if (verifier === 10) return 'K';
  return verifier.toString();
};

// Validar nombre y apellido
export const validateName = (name: string): { valid: boolean; error?: string } => {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Campo requerido' };
  }
  if (name.length < 2) {
    return { valid: false, error: 'Mínimo 2 caracteres' };
  }
  if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ\s'-]+$/.test(name)) {
    return { valid: false, error: 'Solo letras, espacios, guiones y apóstrofes' };
  }
  return { valid: true };
};

// Validar RUT chileno (formato: XX.XXX.XXX-K)
export const validateRUT = (rut: string): { valid: boolean; error?: string } => {
  if (!rut || rut.trim().length === 0) {
    return { valid: false, error: 'RUT requerido' };
  }

  const rutRegex = /^\d{2}\.\d{3}\.\d{3}-[\dK]$/i;
  if (!rutRegex.test(rut)) {
    return { valid: false, error: 'Formato: XX.XXX.XXX-K (ej: 12.345.678-9)' };
  }

  const expectedVerifier = calculateRUTVerifier(rut);
  const actualVerifier = rut.split('-')[1].toUpperCase();

  if (expectedVerifier !== actualVerifier) {
    return { valid: false, error: 'Dígito verificador incorrecto' };
  }

  return { valid: true };
};

// Validar email
export const validateEmail = (email: string): { valid: boolean; error?: string } => {
  if (!email || email.trim().length === 0) {
    return { valid: false, error: 'Email requerido' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Email inválido' };
  }
  return { valid: true };
};

// Validar teléfono (formato: +569 + 8 dígitos)
export const validatePhone = (phone: string): { valid: boolean; error?: string } => {
  if (!phone || phone.trim().length === 0) {
    return { valid: false, error: 'Teléfono requerido' };
  }
  const cleanPhone = phone.replace(/\s/g, '');
  const phoneRegex = /^\+569\d{8}$/;
  if (!phoneRegex.test(cleanPhone)) {
    return { valid: false, error: 'Formato: +569XXXXXXXX (ej: +56912345678)' };
  }
  return { valid: true };
};

// Validar contraseña (mayúscula, minúscula, número, mínimo 8 caracteres)
export const validatePassword = (password: string): { valid: boolean; error?: string } => {
  if (!password || password.length === 0) {
    return { valid: false, error: 'Contraseña requerida' };
  }
  if (password.length < 8) {
    return { valid: false, error: 'Mínimo 8 caracteres' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: 'Debe tener mayúscula' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: 'Debe tener minúscula' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: 'Debe tener número' };
  }
  return { valid: true };
};

// Validar campo de texto general (universidad, carrera, ciudad)
export const validateTextField = (text: string): { valid: boolean; error?: string } => {
  if (!text || text.trim().length === 0) {
    return { valid: false, error: 'Campo requerido' };
  }
  if (text.length < 2) {
    return { valid: false, error: 'Mínimo 2 caracteres' };
  }
  if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ\s'-]+$/.test(text)) {
    return { valid: false, error: 'Solo letras, espacios, guiones y apóstrofes' };
  }
  return { valid: true };
};

// Validar razón social (empresa)
export const validateCompanyName = (name: string): { valid: boolean; error?: string } => {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Razón social requerida' };
  }
  if (name.length < 3) {
    return { valid: false, error: 'Mínimo 3 caracteres' };
  }
  if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s\-\.]+$/.test(name)) {
    return { valid: false, error: 'Solo letras, números, espacios y guiones' };
  }
  return { valid: true };
};

// Validar industria
export const validateIndustry = (industry: string): { valid: boolean; error?: string } => {
  if (!industry || industry.trim().length === 0) {
    return { valid: false, error: 'Industria requerida' };
  }
  return { valid: true };
};

// Validar formulario completo de estudiante
export const validateStudentForm = (data: {
  firstName: string;
  lastName: string;
  studentRUT: string;
  email: string;
  password: string;
  passwordConfirm: string;
  phone: string;
  university: string;
  career: string;
  city: string;
}): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  const firstNameVal = validateName(data.firstName);
  if (!firstNameVal.valid) errors.firstName = firstNameVal.error || '';

  const lastNameVal = validateName(data.lastName);
  if (!lastNameVal.valid) errors.lastName = lastNameVal.error || '';

  const rutVal = validateRUT(data.studentRUT);
  if (!rutVal.valid) errors.studentRUT = rutVal.error || '';

  const emailVal = validateEmail(data.email);
  if (!emailVal.valid) errors.email = emailVal.error || '';

  const phoneVal = validatePhone(data.phone);
  if (!phoneVal.valid) errors.phone = phoneVal.error || '';

  const passwordVal = validatePassword(data.password);
  if (!passwordVal.valid) errors.password = passwordVal.error || '';

  if (data.password !== data.passwordConfirm) {
    errors.passwordConfirm = 'Las contraseñas no coinciden';
  }

  const universityVal = validateTextField(data.university);
  if (!universityVal.valid) errors.university = universityVal.error || '';

  const careerVal = validateTextField(data.career);
  if (!careerVal.valid) errors.career = careerVal.error || '';

  const cityVal = validateTextField(data.city);
  if (!cityVal.valid) errors.city = cityVal.error || '';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Validar formulario completo de empresa
export const validateCompanyForm = (data: {
  companyName: string;
  companyRUT: string;
  email: string;
  industry: string;
  phone: string;
  password: string;
  passwordConfirm: string;
}): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  const companyNameVal = validateCompanyName(data.companyName);
  if (!companyNameVal.valid) errors.companyName = companyNameVal.error || '';

  const rutVal = validateRUT(data.companyRUT);
  if (!rutVal.valid) errors.companyRUT = rutVal.error || '';

  const emailVal = validateEmail(data.email);
  if (!emailVal.valid) errors.email = emailVal.error || '';

  const industryVal = validateIndustry(data.industry);
  if (!industryVal.valid) errors.industry = industryVal.error || '';

  const phoneVal = validatePhone(data.phone);
  if (!phoneVal.valid) errors.phone = phoneVal.error || '';

  const passwordVal = validatePassword(data.password);
  if (!passwordVal.valid) errors.password = passwordVal.error || '';

  if (data.password !== data.passwordConfirm) {
    errors.passwordConfirm = 'Las contraseñas no coinciden';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Validar perfil profesional del estudiante (curriculum)
export const validateStudentProfile = (data: {
  summary?: string;
  skills?: string | string[];
  experience?: string[];
  projects?: string[];
  phone?: string;
  requiredHours?: number | string;
  hasUniversityInsurance?: boolean;
}): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  // summary: máximo 200 palabras, solo letras, números, puntos y comas
  if (data.summary) {
    const trimmed = data.summary.trim();
    const palabras = trimmed.split(/\s+/).filter(p => p.length > 0);

    if (palabras.length > 200) {
      errors.summary = 'Máximo 200 palabras';
    } else if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s\.\,]*$/.test(trimmed)) {
      errors.summary = 'Solo letras, números, puntos y comas permitidos';
    }
  }

  // phone: validar formato +569XXXXXXXX
  if (data.phone) {
    const phoneVal = validatePhone(data.phone);
    if (!phoneVal.valid) {
      errors.phone = phoneVal.error || '';
    }
  }

  // skills: validar array - solo letras, números, puntos y comas, máximo 200 caracteres por ítem
  if (data.skills) {
    const skillsArray = Array.isArray(data.skills) ? data.skills : [];
    skillsArray.forEach((skill) => {
      if (skill.trim().length === 0) {
        errors.skills = 'Las habilidades no pueden estar vacías';
      } else if (skill.length > 200) {
        errors.skills = 'Máximo 200 caracteres por habilidad';
      } else if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s\.\,\/]*$/.test(skill)) {
        errors.skills = 'Solo letras, números, puntos, comas y barras permitidos';
      }
    });
  }

  // experience: validar array - solo letras, números, puntos y comas, máximo 300 caracteres por ítem
  if (data.experience) {
    data.experience.forEach((exp) => {
      if (exp.trim().length === 0) {
        errors.experience = 'La experiencia no puede estar vacía';
      } else if (exp.length > 300) {
        errors.experience = 'Máximo 300 caracteres por experiencia';
      } else if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s\.\,]*$/.test(exp)) {
        errors.experience = 'Solo letras, números, puntos y comas permitidos';
      }
    });
  }

  // projects: validar array - solo letras, números, puntos y comas, máximo 300 caracteres por ítem
  if (data.projects) {
    data.projects.forEach((proj) => {
      if (proj.trim().length === 0) {
        errors.projects = 'Los proyectos no pueden estar vacíos';
      } else if (proj.length > 300) {
        errors.projects = 'Máximo 300 caracteres por proyecto';
      } else if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s\.\,]*$/.test(proj)) {
        errors.projects = 'Solo letras, números, puntos y comas permitidos';
      }
    });
  }

  // requiredHours: entre 1 y 999
  if (data.requiredHours !== undefined && data.requiredHours !== '') {
    const hours = parseInt(String(data.requiredHours));
    if (isNaN(hours) || hours < 1 || hours > 999) {
      errors.requiredHours = 'Horas entre 1 y 999';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};
