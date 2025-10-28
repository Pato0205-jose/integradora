const { CatalogoEntrenamiento, Entrenador } = require('../models');

// Obtener todas las clases de deporte
const getAllClasesDeporte = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[require('sequelize').Op.or] = [
        { nombre: { [require('sequelize').Op.like]: `%${search}%` } },
        { descripcion: { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await CatalogoEntrenamiento.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['nombre', 'ASC']]
    });

    res.json({
      success: true,
      data: {
        clases: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener clases de deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener una clase de deporte por ID
const getClaseDeporteById = async (req, res) => {
  try {
    const { id } = req.params;

    const clase = await CatalogoEntrenamiento.findByPk(id, {
      include: [
        {
          model: require('../models').Entrenador,
          through: { attributes: [] },
          attributes: ['id_entrenador', 'especialidad', 'experiencia']
        }
      ]
    });

    if (!clase) {
      return res.status(404).json({
        success: false,
        message: 'Clase de deporte no encontrada'
      });
    }

    res.json({
      success: true,
      data: { clase }
    });
  } catch (error) {
    console.error('Error al obtener clase de deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nueva clase de deporte
const createClaseDeporte = async (req, res) => {
  try {
    const { nombre, descripcion, duracion_min } = req.body;

    const clase = await CatalogoEntrenamiento.create({
      nombre,
      descripcion,
      duracion_min
    });

    res.status(201).json({
      success: true,
      message: 'Clase de deporte creada exitosamente',
      data: { clase }
    });
  } catch (error) {
    console.error('Error al crear clase de deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar clase de deporte
const updateClaseDeporte = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, duracion_min } = req.body;

    const clase = await CatalogoEntrenamiento.findByPk(id);
    if (!clase) {
      return res.status(404).json({
        success: false,
        message: 'Clase de deporte no encontrada'
      });
    }

    await clase.update({
      nombre,
      descripcion,
      duracion_min
    });

    res.json({
      success: true,
      message: 'Clase de deporte actualizada exitosamente',
      data: { clase }
    });
  } catch (error) {
    console.error('Error al actualizar clase de deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar clase de deporte
const deleteClaseDeporte = async (req, res) => {
  try {
    const { id } = req.params;

    const clase = await CatalogoEntrenamiento.findByPk(id);
    if (!clase) {
      return res.status(404).json({
        success: false,
        message: 'Clase de deporte no encontrada'
      });
    }

    await clase.destroy();

    res.json({
      success: true,
      message: 'Clase de deporte eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar clase de deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllClasesDeporte,
  getClaseDeporteById,
  createClaseDeporte,
  updateClaseDeporte,
  deleteClaseDeporte
};

