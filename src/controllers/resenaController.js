const { Reseña, Cliente, Entrenador, Usuario, Comentario, Reserva } = require('../models');

// Obtener todas las reseñas
const getAllResenas = async (req, res) => {
  try {
    const { page = 1, limit = 10, id_entrenador, id_cliente, calificacion } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (id_entrenador) {
      whereClause.id_entrenador = id_entrenador;
    }
    if (id_cliente) {
      whereClause.id_cliente = id_cliente;
    }
    if (calificacion) {
      whereClause.calificacion = calificacion;
    }

    const { count, rows } = await Reseña.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fecha_reseña', 'DESC']],
      include: [
        {
          model: Cliente,
          attributes: ['id_cliente'],
          include: [{
            model: Usuario,
            attributes: ['nombre', 'apellido']
          }]
        },
        {
          model: Entrenador,
          attributes: ['id_entrenador', 'especialidad'],
          include: [{
            model: Usuario,
            attributes: ['nombre', 'apellido']
          }]
        },
        {
          model: Reserva,
          attributes: ['id_reserva', 'fecha_reserva']
        },
        {
          model: Comentario,
          attributes: ['id_comentario', 'contenido', 'fecha_comentario'],
          include: [{
            model: Cliente,
            attributes: ['id_cliente'],
            include: [{
              model: Usuario,
              attributes: ['nombre', 'apellido']
            }]
          }]
        }
      ]
    });

    res.json({
      success: true,
      data: {
        resenas: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener reseñas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener una reseña por ID
const getResenaById = async (req, res) => {
  try {
    const { id } = req.params;

    const resena = await Reseña.findByPk(id, {
      include: [
        {
          model: Cliente,
          attributes: ['id_cliente'],
          include: [{
            model: Usuario,
            attributes: ['nombre', 'apellido', 'email']
          }]
        },
        {
          model: Entrenador,
          attributes: ['id_entrenador', 'especialidad', 'experiencia'],
          include: [{
            model: Usuario,
            attributes: ['nombre', 'apellido', 'email']
          }]
        },
        {
          model: Reserva,
          attributes: ['id_reserva', 'fecha_reserva', 'estado']
        },
        {
          model: Comentario,
          attributes: ['id_comentario', 'contenido', 'fecha_comentario'],
          include: [{
            model: Cliente,
            attributes: ['id_cliente'],
            include: [{
              model: Usuario,
              attributes: ['nombre', 'apellido']
            }]
          }]
        }
      ]
    });

    if (!resena) {
      return res.status(404).json({
        success: false,
        message: 'Reseña no encontrada'
      });
    }

    res.json({
      success: true,
      data: { resena }
    });
  } catch (error) {
    console.error('Error al obtener reseña:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nueva reseña
const createResena = async (req, res) => {
  try {
    const { id_reserva, calificacion, comentario } = req.body;

    // Obtener el ID del cliente del usuario autenticado
    const clienteId = req.user.clienteId;
    if (!clienteId) {
      return res.status(400).json({
        success: false,
        message: 'Usuario no es un cliente válido'
      });
    }

    // Verificar que la reserva existe y pertenece al cliente autenticado
    const reserva = await Reserva.findOne({
      where: { 
        id_reserva, 
        id_cliente: clienteId,
        estado: 'CONFIRMADA'
      },
      include: [
        {
          model: require('../models').Sesion,
          include: [
            {
              model: require('../models').Horario,
              include: [
                {
                  model: require('../models').Entrenador
                }
              ]
            }
          ]
        }
      ]
    });

    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada, no confirmada o no pertenece al usuario'
      });
    }

    // Verificar que no existe ya una reseña para esta reserva
    const resenaExistente = await Reseña.findOne({
      where: { id_reserva }
    });

    if (resenaExistente) {
      return res.status(409).json({
        success: false,
        message: 'Ya existe una reseña para esta reserva'
      });
    }

    const resena = await Reseña.create({
      id_reserva,
      id_cliente: clienteId,
      id_entrenador: reserva.Sesion.Horario.Entrenador.id_entrenador,
      calificacion,
      comentario: comentario || null
    });

    res.status(201).json({
      success: true,
      message: 'Reseña creada exitosamente',
      data: { resena }
    });
  } catch (error) {
    console.error('Error al crear reseña:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar reseña
const updateResena = async (req, res) => {
  try {
    const { id } = req.params;
    const { calificacion, comentario } = req.body;

    const resena = await Reseña.findByPk(id);
    if (!resena) {
      return res.status(404).json({
        success: false,
        message: 'Reseña no encontrada'
      });
    }

    await resena.update({
      calificacion,
      comentario
    });

    res.json({
      success: true,
      message: 'Reseña actualizada exitosamente',
      data: { resena }
    });
  } catch (error) {
    console.error('Error al actualizar reseña:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar reseña
const deleteResena = async (req, res) => {
  try {
    const { id } = req.params;

    const resena = await Reseña.findByPk(id);
    if (!resena) {
      return res.status(404).json({
        success: false,
        message: 'Reseña no encontrada'
      });
    }

    await resena.destroy();

    res.json({
      success: true,
      message: 'Reseña eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar reseña:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener estadísticas de reseñas por entrenador
const getResenasStats = async (req, res) => {
  try {
    const { id_entrenador } = req.query;

    const whereClause = {};
    if (id_entrenador) {
      whereClause.id_entrenador = id_entrenador;
    }

    const stats = {
      totalResenas: await Reseña.count({ where: whereClause }),
      promedioCalificacion: await Reseña.findOne({
        where: whereClause,
        attributes: [
          [require('sequelize').fn('AVG', require('sequelize').col('calificacion')), 'promedio']
        ],
        raw: true
      }),
      calificacionesPorPuntuacion: {
        5: await Reseña.count({ where: { ...whereClause, calificacion: 5 } }),
        4: await Reseña.count({ where: { ...whereClause, calificacion: 4 } }),
        3: await Reseña.count({ where: { ...whereClause, calificacion: 3 } }),
        2: await Reseña.count({ where: { ...whereClause, calificacion: 2 } }),
        1: await Reseña.count({ where: { ...whereClause, calificacion: 1 } })
      }
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de reseñas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear comentario en reseña
const createComentario = async (req, res) => {
  try {
    const { id_resena, id_cliente, contenido } = req.body;

    // Verificar que la reseña existe
    const resena = await Reseña.findByPk(id_resena);
    if (!resena) {
      return res.status(404).json({
        success: false,
        message: 'Reseña no encontrada'
      });
    }

    const comentario = await Comentario.create({
      id_resena,
      id_cliente,
      contenido
    });

    res.status(201).json({
      success: true,
      message: 'Comentario creado exitosamente',
      data: { comentario }
    });
  } catch (error) {
    console.error('Error al crear comentario:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllResenas,
  getResenaById,
  createResena,
  updateResena,
  deleteResena,
  getResenasStats,
  createComentario
};
