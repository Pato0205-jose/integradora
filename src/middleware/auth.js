const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Usuario, Cliente, Entrenador } = require('../models');

// Generar token JWT
const generateToken = (userId, role = 'user') => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Verificar token JWT
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
  } catch (error) {
    throw new Error('Token inválido');
  }
};

// Hash de contraseña
const hashPassword = async (password) => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Verificar contraseña
const verifyPassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// Middleware de autenticación
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de acceso requerido'
      });
    }

    const decoded = verifyToken(token);
    
    // Buscar el usuario en la base de datos
    const usuario = await Usuario.findByPk(decoded.userId, {
      include: [
        { model: Cliente, required: false },
        { model: Entrenador, required: false }
      ]
    });

    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Determinar el rol del usuario
    let role = usuario.rol ? usuario.rol.toLowerCase() : 'user';

    req.user = {
      id: usuario.id_usuario,
      email: usuario.email,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      role: role,
      clienteId: usuario.Cliente?.id_cliente,
      entrenadorId: usuario.Entrenador?.id_entrenador
    };

    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Token inválido o expirado'
    });
  }
};

// Middleware para verificar roles específicos
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autenticación requerida'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Permisos insuficientes'
      });
    }

    next();
  };
};

module.exports = {
  generateToken,
  verifyToken,
  hashPassword,
  verifyPassword,
  authenticateToken,
  requireRole
};
