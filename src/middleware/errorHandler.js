const { responseUtils } = require('../utils');

// Clase personalizada para errores de la aplicación
class AppError extends Error {
  constructor(message, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// Manejo de errores de Sequelize
const handleSequelizeError = (error) => {
  if (error.name === 'SequelizeValidationError') {
    const errors = error.errors.map(err => ({
      field: err.path,
      message: err.message
    }));
    return responseUtils.error('Error de validación de datos', errors);
  }
  
  if (error.name === 'SequelizeUniqueConstraintError') {
    const field = error.errors[0].path;
    return responseUtils.error(`El ${field} ya existe en el sistema`);
  }
  
  if (error.name === 'SequelizeForeignKeyConstraintError') {
    return responseUtils.error('Referencia a registro inexistente');
  }
  
  if (error.name === 'SequelizeDatabaseError') {
    return responseUtils.error('Error en la base de datos');
  }
  
  return responseUtils.error('Error interno del servidor');
};

// Manejo de errores de JWT
const handleJWTError = () => {
  return responseUtils.error('Token inválido. Por favor, inicia sesión nuevamente.');
};

const handleJWTExpiredError = () => {
  return responseUtils.error('Token expirado. Por favor, inicia sesión nuevamente.');
};

// Middleware global de manejo de errores
const globalErrorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log del error
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Error de Sequelize
  if (err.name && err.name.startsWith('Sequelize')) {
    const response = handleSequelizeError(err);
    return res.status(400).json(response);
  }

  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    const response = handleJWTError();
    return res.status(401).json(response);
  }

  if (err.name === 'TokenExpiredError') {
    const response = handleJWTExpiredError();
    return res.status(401).json(response);
  }

  // Error de validación de Joi
  if (err.isJoi) {
    const response = responseUtils.validationError(err.details);
    return res.status(400).json(response);
  }

  // Error personalizado de la aplicación
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  }

  // Error por defecto
  const response = responseUtils.error('Error interno del servidor');
  res.status(500).json(response);
};

// Middleware para manejar rutas no encontradas
const notFoundHandler = (req, res, next) => {
  const error = new AppError(`Ruta ${req.originalUrl} no encontrada`, 404);
  next(error);
};

// Middleware para manejar errores de sintaxis JSON
const jsonSyntaxErrorHandler = (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'JSON inválido en el cuerpo de la petición'
    });
  }
  next(err);
};

// Middleware para manejar errores de tamaño de archivo
const fileSizeErrorHandler = (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: 'El archivo es demasiado grande'
    });
  }
  next(err);
};

// Función para crear errores personalizados
const createError = (message, statusCode = 500) => {
  return new AppError(message, statusCode);
};

// Función para crear errores de validación
const createValidationError = (message) => {
  return new AppError(message, 400);
};

// Función para crear errores de autorización
const createAuthError = (message = 'No autorizado') => {
  return new AppError(message, 401);
};

// Función para crear errores de permisos
const createForbiddenError = (message = 'Permisos insuficientes') => {
  return new AppError(message, 403);
};

// Función para crear errores de recurso no encontrado
const createNotFoundError = (message = 'Recurso no encontrado') => {
  return new AppError(message, 404);
};

// Función para crear errores de conflicto
const createConflictError = (message = 'Conflicto con el estado actual') => {
  return new AppError(message, 409);
};

module.exports = {
  AppError,
  globalErrorHandler,
  notFoundHandler,
  jsonSyntaxErrorHandler,
  fileSizeErrorHandler,
  createError,
  createValidationError,
  createAuthError,
  createForbiddenError,
  createNotFoundError,
  createConflictError
};
