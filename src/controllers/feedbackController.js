const { RetroalimentacionApp, Usuario } = require('../models');

// Obtener todos los feedbacks
const getAllFeedbacks = async (req, res) => {
  try {
    const { page = 1, limit = 10, id_usuario, tipo } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (id_usuario) {
      whereClause.id_usuario = id_usuario;
    }
    if (tipo) {
      whereClause.tipo = tipo;
    }

    const { count, rows } = await RetroalimentacionApp.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fecha_feedback', 'DESC']],
      include: [
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'apellido', 'email', 'rol']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        feedbacks: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener feedbacks:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener un feedback por ID
const getFeedbackById = async (req, res) => {
  try {
    const { id } = req.params;

    const feedback = await RetroalimentacionApp.findByPk(id, {
      include: [
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'apellido', 'email', 'rol']
        }
      ]
    });

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback no encontrado'
      });
    }

    res.json({
      success: true,
      data: { feedback }
    });
  } catch (error) {
    console.error('Error al obtener feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nuevo feedback
const createFeedback = async (req, res) => {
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

    const feedback = await RetroalimentacionApp.create({
      id_usuario,
      mensaje,
      tipo: tipo || 'SUGERENCIA'
    });

    res.status(201).json({
      success: true,
      message: 'Feedback enviado exitosamente',
      data: { feedback }
    });
  } catch (error) {
    console.error('Error al crear feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar feedback
const updateFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { mensaje, tipo } = req.body;

    const feedback = await RetroalimentacionApp.findByPk(id);
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback no encontrado'
      });
    }

    await feedback.update({
      mensaje,
      tipo
    });

    res.json({
      success: true,
      message: 'Feedback actualizado exitosamente',
      data: { feedback }
    });
  } catch (error) {
    console.error('Error al actualizar feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar feedback
const deleteFeedback = async (req, res) => {
  try {
    const { id } = req.params;

    const feedback = await RetroalimentacionApp.findByPk(id);
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback no encontrado'
      });
    }

    await feedback.destroy();

    res.json({
      success: true,
      message: 'Feedback eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener estadísticas de feedback
const getFeedbackStats = async (req, res) => {
  try {
    const stats = {
      total: await RetroalimentacionApp.count(),
      sugerencias: await RetroalimentacionApp.count({ where: { tipo: 'SUGERENCIA' } }),
      reportesError: await RetroalimentacionApp.count({ where: { tipo: 'REPORTE_ERROR' } }),
      porMes: await RetroalimentacionApp.findAll({
        attributes: [
          [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('fecha_feedback'), '%Y-%m'), 'mes'],
          [require('sequelize').fn('COUNT', require('sequelize').col('id_feedback')), 'cantidad']
        ],
        group: [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('fecha_feedback'), '%Y-%m')],
        order: [[require('sequelize').fn('DATE_FORMAT', require('sequelize').col('fecha_feedback'), '%Y-%m'), 'DESC']],
        limit: 12
      }),
      porRol: await RetroalimentacionApp.findAll({
        attributes: [
          [require('sequelize').col('Usuario.rol'), 'rol'],
          [require('sequelize').fn('COUNT', require('sequelize').col('RetroalimentacionApp.id_feedback')), 'cantidad']
        ],
        include: [{
          model: Usuario,
          attributes: [],
          required: true
        }],
        group: [require('sequelize').col('Usuario.rol')],
        raw: true
      })
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener feedbacks por tipo
const getFeedbacksByTipo = async (req, res) => {
  try {
    const { tipo } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    if (!['SUGERENCIA', 'REPORTE_ERROR'].includes(tipo)) {
      return res.status(400).json({
        success: false,
        message: 'Tipo de feedback inválido'
      });
    }

    const { count, rows } = await RetroalimentacionApp.findAndCountAll({
      where: { tipo },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fecha_feedback', 'DESC']],
      include: [
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'apellido', 'email', 'rol']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        feedbacks: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener feedbacks por tipo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllFeedbacks,
  getFeedbackById,
  createFeedback,
  updateFeedback,
  deleteFeedback,
  getFeedbackStats,
  getFeedbacksByTipo
};

