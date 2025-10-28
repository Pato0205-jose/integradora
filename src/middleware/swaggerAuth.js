const jwt = require('jsonwebtoken');

// Middleware para filtrar endpoints según el rol del usuario
const filterEndpointsByRole = (req, res, next) => {
  try {
    // Solo aplicar filtrado en rutas de Swagger
    if (req.path.startsWith('/api-docs')) {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];

      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
          req.userRole = decoded.role;
        } catch (error) {
          // Token inválido, no establecer rol
          req.userRole = null;
        }
      } else {
        req.userRole = null;
      }
    }

    next();
  } catch (error) {
    next();
  }
};

// Endpoints base para cliente
const clienteEndpoints = [
  // Autenticación
  'POST /api/auth/login',
  'POST /api/auth/register',
  'GET /api/auth/profile',
  'PUT /api/auth/profile',
  'PUT /api/auth/change-password',
  
  // Consultas públicas
  'GET /api/deportes',
  'GET /api/deportes/:id',
  'GET /api/entrenadores',
  'GET /api/entrenadores/:id',
  'GET /api/clases-deporte',
  'GET /api/clases-deporte/:id',
  'GET /api/entrenamientos',
  'GET /api/entrenamientos/:id',
  'GET /api/sesiones',
  'GET /api/sesiones/:id',
  'GET /api/resenas',
  'GET /api/resenas/:id',
  'GET /api/resenas/stats',
  
  // Reservas
  'POST /api/reservas',
  'GET /api/reservas',
  'GET /api/reservas/:id',
  'PUT /api/reservas/:id/cancelar',
  
  // Pagos
  'POST /api/pagos',
  'GET /api/pagos',
  'GET /api/pagos/:id',
  'GET /api/pagos/cliente/:id_cliente',
  
  // Reseñas
  'POST /api/resenas',
  'PUT /api/resenas/:id',
  'DELETE /api/resenas/:id',
  
  // Comentarios
  'POST /api/resenas/:id/comentarios',
  
  // Feedback
  'POST /api/feedbacks',
  'GET /api/feedbacks',
  'GET /api/feedbacks/:id',
  'PUT /api/feedbacks/:id',
  'DELETE /api/feedbacks/:id',
  
  // Notificaciones
  'GET /api/notificaciones',
  'GET /api/notificaciones/:id',
  'PUT /api/notificaciones/:id/leer',
  'PUT /api/notificaciones/usuario/:id/leer-todas',
  'GET /api/notificaciones/usuario/:id/no-leidas'
];

// Endpoints adicionales para entrenador
const entrenadorEndpoints = [
  // Gestión de entrenadores
  'POST /api/entrenadores',
  'PUT /api/entrenadores/:id',
  'DELETE /api/entrenadores/:id',
  'GET /api/entrenadores/:id/stats',
  
  // Gestión de clientes
  'POST /api/clientes',
  'GET /api/clientes',
  'GET /api/clientes/:id',
  'PUT /api/clientes/:id',
  'DELETE /api/clientes/:id',
  'GET /api/clientes/:id/stats',
  
  // Gestión de deportes
  'POST /api/deportes',
  'PUT /api/deportes/:id',
  'DELETE /api/deportes/:id',
  'GET /api/deportes/:id/stats',
  'POST /api/deportes/asignar',
  
  // Gestión de clases de deporte
  'POST /api/clases-deporte',
  'PUT /api/clases-deporte/:id',
  'DELETE /api/clases-deporte/:id',
  
  // Gestión de entrenamientos
  'POST /api/entrenamientos',
  'PUT /api/entrenamientos/:id',
  'DELETE /api/entrenamientos/:id',
  'POST /api/entrenamientos/asignar',
  'PUT /api/entrenamientos/progreso',
  
  // Gestión de sesiones
  'POST /api/sesiones',
  'PUT /api/sesiones/:id',
  'DELETE /api/sesiones/:id',
  
  // Gestión de reservas
  'PUT /api/reservas/:id/estado',
  
  // Gestión de pagos
  'PUT /api/pagos/:id',
  'PUT /api/pagos/:id/procesar',
  'DELETE /api/pagos/:id',
  'GET /api/pagos/stats',
  
  // Gestión de reseñas
  'GET /api/resenas/stats',
  
  // Gestión de notificaciones
  'POST /api/notificaciones',
  'PUT /api/notificaciones/:id',
  'DELETE /api/notificaciones/:id',
  'GET /api/notificaciones/stats',
  
  // Gestión de feedback
  'GET /api/feedbacks/stats',
  'GET /api/feedbacks/tipo/:tipo'
];

// Función para obtener endpoints permitidos por rol
const getEndpointsByRole = (role) => {
  if (role === 'cliente') {
    return clienteEndpoints;
  } else if (role === 'entrenador') {
    return [...clienteEndpoints, ...entrenadorEndpoints];
  }
  return [];
};

// Función para verificar si un endpoint está permitido para un rol
const isEndpointAllowed = (method, path, role) => {
  const allowedEndpoints = getEndpointsByRole(role);
  const endpointKey = `${method} ${path}`;
  
  return allowedEndpoints.some(endpoint => {
    // Convertir parámetros dinámicos para comparación
    const normalizedEndpoint = endpoint.replace(/:\w+/g, ':id');
    const normalizedPath = path.replace(/\/\d+/g, '/:id');
    const normalizedKey = `${method} ${normalizedPath}`;
    
    return normalizedKey === normalizedEndpoint;
  });
};

// Función para filtrar la especificación de Swagger según el rol
const getSwaggerFilteredSpec = (swaggerSpec, userRole) => {
  const filteredSpec = { ...swaggerSpec };
  
  if (!userRole) {
    // Si no hay rol, mostrar todos los endpoints pero con indicadores de seguridad
    filteredSpec.info.description = 'API para gestión de entrenamientos y reservas - Inicia sesión para desbloquear endpoints protegidos';
  } else {
    // Filtrar según el rol
    const filteredPaths = {};
    Object.keys(swaggerSpec.paths).forEach(path => {
      const pathObj = swaggerSpec.paths[path];
      const filteredPath = {};
      
      Object.keys(pathObj).forEach(method => {
        const methodObj = pathObj[method];
        
        // Verificar si el endpoint está permitido para este rol
        if (isEndpointAllowed(method.toUpperCase(), path, userRole)) {
          filteredPath[method] = methodObj;
        }
      });
      
      if (Object.keys(filteredPath).length > 0) {
        filteredPaths[path] = filteredPath;
      }
    });
    
    filteredSpec.paths = filteredPaths;
    filteredSpec.info.description = `API para gestión de entrenamientos y reservas - Rol actual: ${userRole.toUpperCase()}`;
  }
  
  return filteredSpec;
};

module.exports = {
  filterEndpointsByRole,
  getEndpointsByRole,
  isEndpointAllowed,
  getSwaggerFilteredSpec
};

