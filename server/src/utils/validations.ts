/**
 * Validaciones para formularios de registro (Backend)
 */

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

export const validateRUT = (rut: string): { valid: boolean; error?: string } => {
  if (!rut || rut.trim().length === 0) {
    return { valid: false, error: 'RUT requerido' };
  }

  const rutRegex = /^\d{2}\.\d{3}\.\d{3}-[\dK]$/i;
  if (!rutRegex.test(rut)) {
    return { valid: false, error: 'Formato: XX.XXX.XXX-K' };
  }

  const expectedVerifier = calculateRUTVerifier(rut);
  const actualVerifier = rut.split('-')[1].toUpperCase();

  if (expectedVerifier !== actualVerifier) {
    return { valid: false, error: 'Dígito verificador incorrecto' };
  }

  return { valid: true };
};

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

export const validatePhone = (phone: string): { valid: boolean; error?: string } => {
  if (!phone || phone.trim().length === 0) {
    return { valid: false, error: 'Teléfono requerido' };
  }
  const cleanPhone = phone.replace(/\s/g, '');
  const phoneRegex = /^\+569\d{8}$/;
  if (!phoneRegex.test(cleanPhone)) {
    return { valid: false, error: 'Formato: +569XXXXXXXX' };
  }
  return { valid: true };
};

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

export const validateStudentRegistration = (data: any): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  if (!data.firstName || data.firstName.trim().length === 0) {
    errors.firstName = 'Nombre requerido';
  }

  if (!data.lastName || data.lastName.trim().length === 0) {
    errors.lastName = 'Apellido requerido';
  }

  const rutVal = validateRUT(data.studentRUT);
  if (!rutVal.valid) errors.studentRUT = rutVal.error || '';

  const emailVal = validateEmail(data.email);
  if (!emailVal.valid) errors.email = emailVal.error || '';

  const phoneVal = validatePhone(data.phone);
  if (!phoneVal.valid) errors.phone = phoneVal.error || '';

  const passwordVal = validatePassword(data.password);
  if (!passwordVal.valid) errors.password = passwordVal.error || '';

  if (!data.university || data.university.trim().length === 0) {
    errors.university = 'Universidad requerida';
  }

  if (!data.career || data.career.trim().length === 0) {
    errors.career = 'Carrera requerida';
  }

  if (!data.city || data.city.trim().length === 0) {
    errors.city = 'Ciudad requerida';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateCompanyRegistration = (data: any): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  if (!data.companyName || data.companyName.trim().length === 0) {
    errors.companyName = 'Razón social requerida';
  }

  const rutVal = validateRUT(data.companyRUT);
  if (!rutVal.valid) errors.companyRUT = rutVal.error || '';

  if (!data.industry || data.industry.trim().length === 0) {
    errors.industry = 'Industria requerida';
  }

  const emailVal = validateEmail(data.email);
  if (!emailVal.valid) errors.email = emailVal.error || '';

  const phoneVal = validatePhone(data.phone);
  if (!phoneVal.valid) errors.phone = phoneVal.error || '';

  const passwordVal = validatePassword(data.password);
  if (!passwordVal.valid) errors.password = passwordVal.error || '';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateStudentProfile = (data: any): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  // summary: máximo 200 palabras, solo letras, números, puntos y comas
  if (data.summary) {
    const trimmed = data.summary.trim();
    const palabras = trimmed.split(/\s+/).filter((p: string) => p.length > 0);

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
    skillsArray.forEach((skill: string) => {
      if (skill.trim().length === 0) {
        errors.skills = 'Las habilidades no pueden estar vacías';
      } else if (skill.length > 200) {
        errors.skills = 'Máximo 200 caracteres por habilidad';
      } else if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s\.\,\/]*$/.test(skill)) {
        errors.skills = 'Solo letras, números, puntos, comas y barras permitidos';
      }
    });
  }

  // experience: validar array - solo letras, números, puntos y comas, máximo 300
  if (data.experience) {
    const experienceArray = Array.isArray(data.experience) ? data.experience : [];
    experienceArray.forEach((exp: string) => {
      if (exp.trim().length === 0) {
        errors.experience = 'La experiencia no puede estar vacía';
      } else if (exp.length > 300) {
        errors.experience = 'Máximo 300 caracteres por experiencia';
      } else if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s\.\,]*$/.test(exp)) {
        errors.experience = 'Solo letras, números, puntos y comas permitidos';
      }
    });
  }

  // projects: validar array - solo letras, números, puntos y comas, máximo 300
  if (data.projects) {
    const projectsArray = Array.isArray(data.projects) ? data.projects : [];
    projectsArray.forEach((proj: string) => {
      if (proj.trim().length === 0) {
        errors.projects = 'Los proyectos no pueden estar vacíos';
      } else if (proj.length > 300) {
        errors.projects = 'Máximo 300 caracteres por proyecto';
      } else if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s\.\,]*$/.test(proj)) {
        errors.projects = 'Solo letras, números, puntos y comas permitidos';
      }
    });
  }

  // requiredHours: número entre 1 y 999
  if (data.requiredHours) {
    const hours = parseInt(data.requiredHours);
    if (isNaN(hours) || hours < 1 || hours > 999) {
      errors.requiredHours = 'Horas entre 1 y 999';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};