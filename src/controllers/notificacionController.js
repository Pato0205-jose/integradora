const { Notificacion, Usuario } = require('../models');

// Obtener todas las notificaciones
const getAllNotificaciones = async (req, res) => {
  try {
    const { page = 1, limit = 10, id_usuario, tipo, leido } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (id_usuario) {
      whereClause.id_usuario = id_usuario;
    }
    if (tipo) {
      whereClause.tipo = tipo;
    }
    if (leido !== undefined) {
      whereClause.leido = leido === 'true';
    }

    const { count, rows } = await Notificacion.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fecha_envio', 'DESC']],
      include: [
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'apellido', 'email']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        notificaciones: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener notificaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener una notificación por ID
const getNotificacionById = async (req, res) => {
  try {
    const { id } = req.params;

    const notificacion = await Notificacion.findByPk(id, {
      include: [
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'apellido', 'email']
        }
      ]
    });

    if (!notificacion) {
      return res.status(404).json({
        success: false,
        message: 'Notificación no encontrada'
      });
    }

    res.json({
      success: true,
      data: { notificacion }
    });
  } catch (error) {
    console.error('Error al obtener notificación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nueva notificación
const createNotificacion = async (req, res) => {
  try {
    const { id_usuario, mensaje, tipo } = req.body;

    // Verificar que el usuario existe
    const usuario = await Usuario.findByPk(id_usuario);
    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    const notificacion = await Notificacion.create({
      id_usuario,
      mensaje,
      tipo: tipo || 'GENERAL',
      leido: false
    });

    res.status(201).json({
      success: true,
      message: 'Notificación creada exitosamente',
      data: { notificacion }
    });
  } catch (error) {
    console.error('Error al crear notificación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar notificación
const updateNotificacion = async (req, res) => {
  try {
    const { id } = req.params;
    const { mensaje, tipo, leido } = req.body;

    const notificacion = await Notificacion.findByPk(id);
    if (!notificacion) {
      return res.status(404).json({
        success: false,
        message: 'Notificación no encontrada'
      });
    }

    const updateData = {};
    if (mensaje !== undefined) updateData.mensaje = mensaje;
    if (tipo !== undefined) updateData.tipo = tipo;
    if (leido !== undefined) {
      updateData.leido = leido;
      if (leido) {
        updateData.fecha_leido = new Date();
      }
    }

    await notificacion.update(updateData);

    res.json({
      success: true,
      message: 'Notificación actualizada exitosamente',
      data: { notificacion }
    });
  } catch (error) {
    console.error('Error al actualizar notificación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar notificación
const deleteNotificacion = async (req, res) => {
  try {
    const { id } = req.params;

    const notificacion = await Notificacion.findByPk(id);
    if (!notificacion) {
      return res.status(404).json({
        success: false,
        message: 'Notificación no encontrada'
      });
    }

    await notificacion.destroy();

    res.json({
      success: true,
      message: 'Notificación eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar notificación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Marcar notificación como leída
const marcarComoLeida = async (req, res) => {
  try {
    const { id } = req.params;

    const notificacion = await Notificacion.findByPk(id);
    if (!notificacion) {
      return res.status(404).json({
        success: false,
        message: 'Notificación no encontrada'
      });
    }

    await notificacion.update({
      leido: true,
      fecha_leido: new Date()
    });

    res.json({
      success: true,
      message: 'Notificación marcada como leída',
      data: { notificacion }
    });
  } catch (error) {
    console.error('Error al marcar notificación como leída:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Marcar todas las notificaciones de un usuario como leídas
const marcarTodasComoLeidas = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    await Notificacion.update(
      { 
        leido: true,
        fecha_leido: new Date()
      },
      { 
        where: { 
          id_usuario,
          leido: false
        } 
      }
    );

    res.json({
      success: true,
      message: 'Todas las notificaciones marcadas como leídas'
    });
  } catch (error) {
    console.error('Error al marcar todas las notificaciones como leídas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener notificaciones no leídas de un usuario
const getNotificacionesNoLeidas = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const notificaciones = await Notificacion.findAll({
      where: {
        id_usuario,
        leido: false
      },
      order: [['fecha_envio', 'DESC']],
      include: [
        {
          model: Usuario,
          attributes: ['nombre', 'apellido']
        }
      ]
    });

    res.json({
      success: true,
      data: { notificaciones }
    });
  } catch (error) {
    console.error('Error al obtener notificaciones no leídas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener estadísticas de notificaciones
const getNotificacionesStats = async (req, res) => {
  try {
    const { id_usuario } = req.query;

    const whereClause = {};
    if (id_usuario) {
      whereClause.id_usuario = id_usuario;
    }

    const stats = {
      total: await Notificacion.count({ where: whereClause }),
      leidas: await Notificacion.count({ where: { ...whereClause, leido: true } }),
      noLeidas: await Notificacion.count({ where: { ...whereClause, leido: false } }),
      porTipo: {
        RESERVA: await Notificacion.count({ where: { ...whereClause, tipo: 'RESERVA' } }),
        PAGO: await Notificacion.count({ where: { ...whereClause, tipo: 'PAGO' } }),
        GENERAL: await Notificacion.count({ where: { ...whereClause, tipo: 'GENERAL' } })
      }
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de notificaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllNotificaciones,
  getNotificacionById,
  createNotificacion,
  updateNotificacion,
  deleteNotificacion,
  marcarComoLeida,
  marcarTodasComoLeidas,
  getNotificacionesNoLeidas,
  getNotificacionesStats
};

