const { CatalogoEntrenamiento, CatalogoActividades, Entrenador, Cliente } = require('../models');

// Obtener todos los entrenamientos
const getAllEntrenamientos = async (req, res) => {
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

    const { count, rows } = await CatalogoEntrenamiento.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['nombre', 'ASC']],
      include: [
        {
          model: ClaseDeporte,
          through: { attributes: ['detalle_actividad', 'orden_ejecucion'] },
          attributes: ['id_deporte', 'nombre', 'descripcion', 'duracion_min']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        entrenamientos: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener entrenamientos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener un entrenamiento por ID
const getEntrenamientoById = async (req, res) => {
  try {
    const { id } = req.params;

    const entrenamiento = await CatalogoEntrenamiento.findByPk(id, {
      include: [
        {
          model: ClaseDeporte,
          through: { attributes: ['detalle_actividad', 'orden_ejecucion'] },
          attributes: ['id_deporte', 'nombre', 'descripcion', 'duracion_min']
        }
      ]
    });

    if (!entrenamiento) {
      return res.status(404).json({
        success: false,
        message: 'CatalogoEntrenamiento no encontrado'
      });
    }

    res.json({
      success: true,
      data: { entrenamiento }
    });
  } catch (error) {
    console.error('Error al obtener entrenamiento:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nuevo entrenamiento
const createEntrenamiento = async (req, res) => {
  try {
    const { nombre, descripcion, nivel, duracion_dias, actividades } = req.body;

    const entrenamiento = await CatalogoEntrenamiento.create({
      nombre,
      descripcion,
      nivel,
      duracion_dias
    });

    // Si se proporcionan actividades, agregarlas
    if (actividades && actividades.length > 0) {
      const actividadesData = actividades.map(actividad => ({
        id_entrenamiento: entrenamiento.id_entrenamiento,
        id_deporte: actividad.id_deporte,
        detalle_actividad: actividad.detalle_actividad,
        orden_ejecucion: actividad.orden_ejecucion
      }));

      await CatalogoActividades.bulkCreate(actividadesData);
    }

    res.status(201).json({
      success: true,
      message: 'CatalogoEntrenamiento creado exitosamente',
      data: { entrenamiento }
    });
  } catch (error) {
    console.error('Error al crear entrenamiento:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar entrenamiento
const updateEntrenamiento = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, nivel, duracion_dias, actividades } = req.body;

    const entrenamiento = await CatalogoEntrenamiento.findByPk(id);
    if (!entrenamiento) {
      return res.status(404).json({
        success: false,
        message: 'CatalogoEntrenamiento no encontrado'
      });
    }

    await entrenamiento.update({
      nombre,
      descripcion,
      nivel,
      duracion_dias
    });

    // Si se proporcionan actividades, actualizarlas
    if (actividades) {
      // Eliminar actividades existentes
      await CatalogoActividades.destroy({
        where: { id_entrenamiento: id }
      });

      // Crear nuevas actividades
      if (actividades.length > 0) {
        const actividadesData = actividades.map(actividad => ({
          id_entrenamiento: id,
          id_deporte: actividad.id_deporte,
          detalle_actividad: actividad.detalle_actividad,
          orden_ejecucion: actividad.orden_ejecucion
        }));

        await CatalogoActividades.bulkCreate(actividadesData);
      }
    }

    res.json({
      success: true,
      message: 'CatalogoEntrenamiento actualizado exitosamente',
      data: { entrenamiento }
    });
  } catch (error) {
    console.error('Error al actualizar entrenamiento:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar entrenamiento
const deleteEntrenamiento = async (req, res) => {
  try {
    const { id } = req.params;

    const entrenamiento = await CatalogoEntrenamiento.findByPk(id);
    if (!entrenamiento) {
      return res.status(404).json({
        success: false,
        message: 'CatalogoEntrenamiento no encontrado'
      });
    }

    await entrenamiento.destroy();

    res.json({
      success: true,
      message: 'CatalogoEntrenamiento eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar entrenamiento:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Asignar entrenamiento a cliente
const asignarEntrenamientoACliente = async (req, res) => {
  try {
    const { id_cliente, id_entrenamiento } = req.body;

    // Verificar si ya existe la asignación
    const existingAssignment = await Cliente.findOne({
      where: { id_cliente, id_entrenamiento }
    });

    if (existingAssignment) {
      return res.status(409).json({
        success: false,
        message: 'El entrenamiento ya está asignado a este cliente'
      });
    }

    const asignacion = await Cliente.create({
      id_cliente,
      id_entrenamiento,
      progreso: 0.00
    });

    res.status(201).json({
      success: true,
      message: 'CatalogoEntrenamiento asignado exitosamente',
      data: { asignacion }
    });
  } catch (error) {
    console.error('Error al asignar entrenamiento:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar progreso del entrenamiento
const actualizarProgresoEntrenamiento = async (req, res) => {
  try {
    const { id_cliente, id_entrenamiento, progreso } = req.body;

    const asignacion = await Cliente.findOne({
      where: { id_cliente, id_entrenamiento }
    });

    if (!asignacion) {
      return res.status(404).json({
        success: false,
        message: 'Asignación de entrenamiento no encontrada'
      });
    }

    await asignacion.update({ progreso });

    res.json({
      success: true,
      message: 'Progreso actualizado exitosamente',
      data: { asignacion }
    });
  } catch (error) {
    console.error('Error al actualizar progreso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllEntrenamientos,
  getEntrenamientoById,
  createEntrenamiento,
  updateEntrenamiento,
  deleteEntrenamiento,
  asignarEntrenamientoACliente,
  actualizarProgresoEntrenamiento
};

