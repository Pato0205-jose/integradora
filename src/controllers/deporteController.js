const { Deporte, Entrenador_Deporte, CatalogoActividades } = require('../models');

// Obtener todos los deportes
const getAllDeportes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, nivel } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[require('sequelize').Op.or] = [
        { nombre: { [require('sequelize').Op.like]: `%${search}%` } },
        { descripcion: { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }
    if (nivel) {
      whereClause.nivel = nivel;
    }

    const { count, rows } = await Deporte.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['nombre', 'ASC']],
      include: [
        {
          model: require('../models').Entrenador,
          through: { attributes: [] },
          attributes: ['id_entrenador', 'especialidad', 'experiencia'],
          include: [{
            model: require('../models').Usuario,
            attributes: ['nombre', 'apellido']
          }]
        }
      ]
    });

    res.json({
      success: true,
      data: {
        deportes: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener deportes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener un deporte por ID
const getDeporteById = async (req, res) => {
  try {
    const { id } = req.params;

    const deporte = await Deporte.findByPk(id, {
      include: [
        {
          model: require('../models').Entrenador,
          through: { attributes: [] },
          attributes: ['id_entrenador', 'especialidad', 'experiencia', 'descripcion', 'foto_url'],
          include: [{
            model: require('../models').Usuario,
            attributes: ['nombre', 'apellido', 'email']
          }]
        },
        {
          model: CatalogoActividades,
          attributes: ['id_actividad', 'estado', 'fecha_inicio', 'fecha_fin'],
          include: [{
            model: require('../models').Cliente,
            attributes: ['id_cliente'],
            include: [{
              model: require('../models').Usuario,
              attributes: ['nombre', 'apellido']
            }]
          }]
        }
      ]
    });

    if (!deporte) {
      return res.status(404).json({
        success: false,
        message: 'Deporte no encontrado'
      });
    }

    res.json({
      success: true,
      data: { deporte }
    });
  } catch (error) {
    console.error('Error al obtener deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nuevo deporte
const createDeporte = async (req, res) => {
  try {
    const { nombre, descripcion, nivel } = req.body;

    const deporte = await Deporte.create({
      nombre,
      descripcion,
      nivel
    });

    res.status(201).json({
      success: true,
      message: 'Deporte creado exitosamente',
      data: { deporte }
    });
  } catch (error) {
    console.error('Error al crear deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar deporte
const updateDeporte = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, nivel } = req.body;

    const deporte = await Deporte.findByPk(id);
    if (!deporte) {
      return res.status(404).json({
        success: false,
        message: 'Deporte no encontrado'
      });
    }

    await deporte.update({
      nombre,
      descripcion,
      nivel
    });

    res.json({
      success: true,
      message: 'Deporte actualizado exitosamente',
      data: { deporte }
    });
  } catch (error) {
    console.error('Error al actualizar deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar deporte
const deleteDeporte = async (req, res) => {
  try {
    const { id } = req.params;

    const deporte = await Deporte.findByPk(id);
    if (!deporte) {
      return res.status(404).json({
        success: false,
        message: 'Deporte no encontrado'
      });
    }

    // Verificar si tiene actividades asociadas
    const actividadesAsociadas = await CatalogoActividades.count({
      where: { id_deporte: id }
    });

    if (actividadesAsociadas > 0) {
      return res.status(400).json({
        success: false,
        message: 'No se puede eliminar el deporte porque tiene actividades asociadas'
      });
    }

    await deporte.destroy();

    res.json({
      success: true,
      message: 'Deporte eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener estadísticas del deporte
const getDeporteStats = async (req, res) => {
  try {
    const { id } = req.params;

    const deporte = await Deporte.findByPk(id);
    if (!deporte) {
      return res.status(404).json({
        success: false,
        message: 'Deporte no encontrado'
      });
    }

    const stats = {
      totalEntrenadores: await Entrenador_Deporte.count({ where: { id_deporte: id } }),
      totalActividades: await CatalogoActividades.count({ where: { id_deporte: id } }),
      actividadesEnCurso: await CatalogoActividades.count({ where: { id_deporte: id, estado: 'EN_CURSO' } }),
      actividadesFinalizadas: await CatalogoActividades.count({ where: { id_deporte: id, estado: 'FINALIZADO' } }),
      actividadesPendientes: await CatalogoActividades.count({ where: { id_deporte: id, estado: 'PENDIENTE' } })
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas del deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Asignar deporte a entrenador
const asignarDeporteAEntrenador = async (req, res) => {
  try {
    const { id_entrenador, id_deporte } = req.body;

    // Verificar si ya existe la asignación
    const existingAssignment = await Entrenador_Deporte.findOne({
      where: { id_entrenador, id_deporte }
    });

    if (existingAssignment) {
      return res.status(409).json({
        success: false,
        message: 'El entrenador ya está asignado a este deporte'
      });
    }

    const asignacion = await Entrenador_Deporte.create({
      id_entrenador,
      id_deporte
    });

    res.status(201).json({
      success: true,
      message: 'Deporte asignado al entrenador exitosamente',
      data: { asignacion }
    });
  } catch (error) {
    console.error('Error al asignar deporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllDeportes,
  getDeporteById,
  createDeporte,
  updateDeporte,
  deleteDeporte,
  getDeporteStats,
  asignarDeporteAEntrenador
};

