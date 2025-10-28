const Joi = require('joi');

// Esquemas de validación para autenticación
const registerSchema = Joi.object({
  nombre: Joi.string().min(2).max(100).required().messages({
    'string.min': 'El nombre debe tener al menos 2 caracteres',
    'string.max': 'El nombre no puede exceder 100 caracteres',
    'any.required': 'El nombre es requerido'
  }),
  apellido: Joi.string().min(2).max(100).required().messages({
    'string.min': 'El apellido debe tener al menos 2 caracteres',
    'string.max': 'El apellido no puede exceder 100 caracteres',
    'any.required': 'El apellido es requerido'
  }),
  email: Joi.string().email().max(150).required().messages({
    'string.email': 'Debe proporcionar un email válido',
    'string.max': 'El email no puede exceder 150 caracteres',
    'any.required': 'El email es requerido'
  }),
  password: Joi.string().min(6).max(128).required().messages({
    'string.min': 'La contraseña debe tener al menos 6 caracteres',
    'string.max': 'La contraseña no puede exceder 128 caracteres',
    'any.required': 'La contraseña es requerida'
  }),
  role: Joi.string().valid('cliente', 'entrenador').required().messages({
    'any.only': 'El rol debe ser cliente o entrenador',
    'any.required': 'El rol es requerido'
  }),
  // Campos específicos para cliente
  telefono: Joi.when('role', {
    is: 'cliente',
    then: Joi.string().max(20).optional(),
    otherwise: Joi.forbidden()
  }),
  direccion: Joi.when('role', {
    is: 'cliente',
    then: Joi.string().max(255).optional(),
    otherwise: Joi.forbidden()
  }),
  // Campos específicos para entrenador
  especialidad: Joi.when('role', {
    is: 'entrenador',
    then: Joi.string().max(100).optional(),
    otherwise: Joi.forbidden()
  }),
  experiencia: Joi.when('role', {
    is: 'entrenador',
    then: Joi.string().max(100).optional(),
    otherwise: Joi.forbidden()
  }),
  descripcion: Joi.when('role', {
    is: 'entrenador',
    then: Joi.string().optional(),
    otherwise: Joi.forbidden()
  }),
  foto_url: Joi.when('role', {
    is: 'entrenador',
    then: Joi.string().uri().optional(),
    otherwise: Joi.forbidden()
  })
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Debe proporcionar un email válido',
    'any.required': 'El email es requerido'
  }),
  password: Joi.string().required().messages({
    'any.required': 'La contraseña es requerida'
  })
});

// Esquemas de validación para otras entidades
const clienteSchema = Joi.object({
  telefono: Joi.string().max(20).optional(),
  direccion: Joi.string().max(255).optional()
});

const entrenadorSchema = Joi.object({
  especialidad: Joi.string().max(100).optional(),
  experiencia: Joi.string().max(100).optional(),
  descripcion: Joi.string().optional(),
  foto_url: Joi.string().uri().optional()
});

const claseDeporteSchema = Joi.object({
  nombre: Joi.string().min(2).max(100).required(),
  descripcion: Joi.string().optional(),
  duracion_min: Joi.number().integer().min(1).optional()
});

const entrenamientoSchema = Joi.object({
  nombre: Joi.string().min(2).max(100).required(),
  descripcion: Joi.string().optional(),
  nivel: Joi.string().max(50).optional(),
  duracion_dias: Joi.number().integer().min(1).optional()
});

const sesionEntrenamientoSchema = Joi.object({
  id_entrenador: Joi.number().integer().required(),
  id_deporte: Joi.number().integer().required(),
  fecha: Joi.date().required(),
  hora_inicio: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  hora_fin: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  capacidad_max: Joi.number().integer().min(1).default(10),
  cupos_disponibles: Joi.number().integer().min(0).default(10)
});

const reservaSchema = Joi.object({
  id_sesion: Joi.number().integer().required(),
  estado: Joi.string().valid('Pendiente', 'Confirmada', 'Cancelada').default('Pendiente')
});

const pagoSchema = Joi.object({
  id_reserva: Joi.number().integer().required(),
  monto: Joi.number().precision(2).positive().required(),
  metodo: Joi.string().max(50).required(),
  estado: Joi.string().valid('Pendiente', 'Completado', 'Fallido').default('Pendiente')
});

const resenaSchema = Joi.object({
  id_entrenador: Joi.number().integer().required(),
  calificacion: Joi.number().integer().min(1).max(5).required(),
  comentario: Joi.string().optional()
});

const feedbackGeneralSchema = Joi.object({
  mensaje: Joi.string().min(10).required(),
  tipo_fee: Joi.string().max(50).optional()
});

const notificacionSchema = Joi.object({
  id_usuario: Joi.number().integer().required(),
  mensaje: Joi.string().min(5).required()
});

const comentarioResenaSchema = Joi.object({
  id_resena: Joi.number().integer().required(),
  contenido: Joi.string().min(5).required()
});

const disponibilidadEntrenadorSchema = Joi.object({
  dia_semana: Joi.string().valid('Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo').required(),
  hora_inicio: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  hora_fin: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  es_recurrente: Joi.boolean().default(true)
});

// Middleware de validación
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Datos de entrada inválidos',
        errors
      });
    }
    
    req.body = value;
    next();
  };
};

module.exports = {
  registerSchema,
  loginSchema,
  clienteSchema,
  entrenadorSchema,
  claseDeporteSchema,
  entrenamientoSchema,
  sesionEntrenamientoSchema,
  reservaSchema,
  pagoSchema,
  resenaSchema,
  feedbackGeneralSchema,
  notificacionSchema,
  comentarioResenaSchema,
  disponibilidadEntrenadorSchema,
  validate
};

