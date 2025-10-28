const { Op } = require('sequelize');

// Utilidades para consultas de base de datos
const dbUtils = {
  // Crear condiciones de búsqueda
  createSearchConditions: (searchTerm, fields) => {
    if (!searchTerm) return {};
    
    return {
      [Op.or]: fields.map(field => ({
        [field]: { [Op.like]: `%${searchTerm}%` }
      }))
    };
  },

  // Crear condiciones de filtro por fecha
  createDateFilter: (startDate, endDate, field = 'createdAt') => {
    const conditions = {};
    
    if (startDate) {
      conditions[field] = { ...conditions[field], [Op.gte]: startDate };
    }
    
    if (endDate) {
      conditions[field] = { ...conditions[field], [Op.lte]: endDate };
    }
    
    return conditions;
  },

  // Crear paginación
  createPagination: (page = 1, limit = 10) => {
    const offset = (page - 1) * limit;
    return {
      limit: parseInt(limit),
      offset: parseInt(offset)
    };
  },

  // Formatear respuesta con paginación
  formatPaginatedResponse: (data, page, limit) => {
    const { count, rows } = data;
    return {
      data: rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  }
};

// Utilidades para validación
const validationUtils = {
  // Validar formato de email
  isValidEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validar formato de teléfono
  isValidPhone: (phone) => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone);
  },

  // Validar formato de hora
  isValidTime: (time) => {
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return timeRegex.test(time);
  },

  // Validar formato de fecha
  isValidDate: (date) => {
    return !isNaN(Date.parse(date));
  }
};

// Utilidades para formateo de respuestas
const responseUtils = {
  // Respuesta exitosa
  success: (message, data = null) => ({
    success: true,
    message,
    ...(data && { data })
  }),

  // Respuesta de error
  error: (message, errors = null) => ({
    success: false,
    message,
    ...(errors && { errors })
  }),

  // Respuesta de validación
  validationError: (errors) => ({
    success: false,
    message: 'Datos de entrada inválidos',
    errors: errors.map(error => ({
      field: error.path.join('.'),
      message: error.message
    }))
  })
};

// Utilidades para manejo de archivos
const fileUtils = {
  // Validar tipo de archivo de imagen
  isValidImageType: (mimetype) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    return validTypes.includes(mimetype);
  },

  // Generar nombre único para archivo
  generateUniqueFileName: (originalName) => {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = originalName.split('.').pop();
    return `${timestamp}_${randomString}.${extension}`;
  }
};

// Utilidades para fechas
const dateUtils = {
  // Formatear fecha para mostrar
  formatDate: (date, format = 'YYYY-MM-DD') => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    
    switch (format) {
      case 'YYYY-MM-DD':
        return `${year}-${month}-${day}`;
      case 'DD/MM/YYYY':
        return `${day}/${month}/${year}`;
      default:
        return d.toISOString();
    }
  },

  // Verificar si una fecha está en el futuro
  isFutureDate: (date) => {
    return new Date(date) > new Date();
  },

  // Verificar si una fecha está en el pasado
  isPastDate: (date) => {
    return new Date(date) < new Date();
  },

  // Calcular diferencia en días
  daysDifference: (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
};

// Utilidades para encriptación
const cryptoUtils = {
  // Generar token aleatorio
  generateRandomToken: (length = 32) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  // Generar código de verificación
  generateVerificationCode: (length = 6) => {
    const chars = '0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
};

module.exports = {
  dbUtils,
  validationUtils,
  responseUtils,
  fileUtils,
  dateUtils,
  cryptoUtils
};

