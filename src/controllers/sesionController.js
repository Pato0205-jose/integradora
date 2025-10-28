const { Sesion, Entrenador, CatalogoEntrenamiento, Reserva, Cliente } = require('../models');

// Obtener todas las sesiones de entrenamiento
const getAllSesiones = async (req, res) => {
  try {
    const { page = 1, limit = 10, fecha, id_entrenador, id_deporte } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (fecha) {
      whereClause.fecha = fecha;
    }
    if (id_entrenador) {
      whereClause.id_entrenador = id_entrenador;
    }
    if (id_deporte) {
      whereClause.id_deporte = id_deporte;
    }

    const { count, rows } = await Sesion.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fecha', 'ASC'], ['hora_inicio', 'ASC']],
      include: [
        {
          model: Entrenador,
          attributes: ['id_entrenador', 'especialidad', 'experiencia'],
          include: [{
            model: require('../models').Usuario,
            attributes: ['nombre', 'apellido']
          }]
        },
        {
          model: ClaseDeporte,
          attributes: ['id_deporte', 'nombre', 'descripcion', 'duracion_min']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        sesiones: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener sesiones:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener una sesión por ID
const getSesionById = async (req, res) => {
  try {
    const { id } = req.params;

    const sesion = await Sesion.findByPk(id, {
      include: [
        {
          model: Entrenador,
          attributes: ['id_entrenador', 'especialidad', 'experiencia'],
          include: [{
            model: require('../models').Usuario,
            attributes: ['nombre', 'apellido']
          }]
        },
        {
          model: ClaseDeporte,
          attributes: ['id_deporte', 'nombre', 'descripcion', 'duracion_min']
        },
        {
          model: Reserva,
          attributes: ['id_reserva', 'fecha_reserva', 'estado'],
          include: [{
            model: Cliente,
            attributes: ['id_cliente'],
            include: [{
              model: require('../models').Usuario,
              attributes: ['nombre', 'apellido']
            }]
          }]
        }
      ]
    });

    if (!sesion) {
      return res.status(404).json({
        success: false,
        message: 'Sesión no encontrada'
      });
    }

    res.json({
      success: true,
      data: { sesion }
    });
  } catch (error) {
    console.error('Error al obtener sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nueva sesión de entrenamiento
const createSesion = async (req, res) => {
  try {
    const { id_entrenador, id_deporte, fecha, hora_inicio, hora_fin, capacidad_max } = req.body;

    // Verificar que el entrenador existe
    const entrenador = await Entrenador.findByPk(id_entrenador);
    if (!entrenador) {
      return res.status(404).json({
        success: false,
        message: 'Entrenador no encontrado'
      });
    }

    // Verificar que la clase de deporte existe
    const claseDeporte = await ClaseDeporte.findByPk(id_deporte);
    if (!claseDeporte) {
      return res.status(404).json({
        success: false,
        message: 'Clase de deporte no encontrada'
      });
    }

    // Verificar que el entrenador puede enseñar esta clase
    const entrenadorClase = await require('../models').EntrenadorClase.findOne({
      where: { id_entrenador, id_deporte }
    });
    if (!entrenadorClase) {
      return res.status(400).json({
        success: false,
        message: 'El entrenador no está capacitado para enseñar esta clase'
      });
    }

    const sesion = await Sesion.create({
      id_entrenador,
      id_deporte,
      fecha,
      hora_inicio,
      hora_fin,
      capacidad_max: capacidad_max || 10,
      cupos_disponibles: capacidad_max || 10
    });

    res.status(201).json({
      success: true,
      message: 'Sesión creada exitosamente',
      data: { sesion }
    });
  } catch (error) {
    console.error('Error al crear sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar sesión
const updateSesion = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha, hora_inicio, hora_fin, capacidad_max } = req.body;

    const sesion = await Sesion.findByPk(id);
    if (!sesion) {
      return res.status(404).json({
        success: false,
        message: 'Sesión no encontrada'
      });
    }

    // Calcular nuevos cupos disponibles si cambia la capacidad
    let cupos_disponibles = sesion.cupos_disponibles;
    if (capacidad_max && capacidad_max !== sesion.capacidad_max) {
      const reservasConfirmadas = await Reserva.count({
        where: { id_sesion: id, estado: 'Confirmada' }
      });
      cupos_disponibles = Math.max(0, capacidad_max - reservasConfirmadas);
    }

    await sesion.update({
      fecha,
      hora_inicio,
      hora_fin,
      capacidad_max,
      cupos_disponibles
    });

    res.json({
      success: true,
      message: 'Sesión actualizada exitosamente',
      data: { sesion }
    });
  } catch (error) {
    console.error('Error al actualizar sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar sesión
const deleteSesion = async (req, res) => {
  try {
    const { id } = req.params;

    const sesion = await Sesion.findByPk(id);
    if (!sesion) {
      return res.status(404).json({
        success: false,
        message: 'Sesión no encontrada'
      });
    }

    // Verificar si hay reservas confirmadas
    const reservasConfirmadas = await Reserva.count({
      where: { id_sesion: id, estado: 'Confirmada' }
    });

    if (reservasConfirmadas > 0) {
      return res.status(400).json({
        success: false,
        message: 'No se puede eliminar la sesión porque tiene reservas confirmadas'
      });
    }

    await sesion.destroy();

    res.json({
      success: true,
      message: 'Sesión eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllSesiones,
  getSesionById,
  createSesion,
  updateSesion,
  deleteSesion
};

