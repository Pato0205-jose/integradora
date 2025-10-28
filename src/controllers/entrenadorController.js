const { Entrenador, Usuario, Deporte, Entrenador_Deporte, Horario, CatalogoActividades, Reseña } = require('../models');

// Obtener todos los entrenadores
const getAllEntrenadores = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, especialidad } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[require('sequelize').Op.or] = [
        { '$Usuario.nombre$': { [require('sequelize').Op.like]: `%${search}%` } },
        { '$Usuario.apellido$': { [require('sequelize').Op.like]: `%${search}%` } },
        { '$Usuario.email$': { [require('sequelize').Op.like]: `%${search}%` } },
        { especialidad: { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }
    if (especialidad) {
      whereClause.especialidad = { [require('sequelize').Op.like]: `%${especialidad}%` };
    }

    const { count, rows } = await Entrenador.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['experiencia', 'DESC']],
      include: [
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'apellido', 'email', 'rol', 'creado_en']
        },
        {
          model: Deporte,
          through: { attributes: [] },
          attributes: ['id_deporte', 'nombre', 'nivel']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        entrenadores: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener entrenadores:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener un entrenador por ID
const getEntrenadorById = async (req, res) => {
  try {
    const { id } = req.params;

    const entrenador = await Entrenador.findByPk(id, {
      include: [
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'apellido', 'email', 'rol', 'creado_en']
        },
        {
          model: Deporte,
          through: { attributes: [] },
          attributes: ['id_deporte', 'nombre', 'nivel', 'descripcion']
        },
        {
          model: Horario,
          attributes: ['id_horario', 'dia', 'hora_inicio', 'hora_fin']
        },
        {
          model: CatalogoActividades,
          attributes: ['id_actividad', 'estado', 'fecha_inicio', 'fecha_fin', 'notas']
        },
        {
          model: Reseña,
          attributes: ['id_reseña', 'calificacion', 'comentario', 'fecha_reseña']
        }
      ]
    });

    if (!entrenador) {
      return res.status(404).json({
        success: false,
        message: 'Entrenador no encontrado'
      });
    }

    res.json({
      success: true,
      data: { entrenador }
    });
  } catch (error) {
    console.error('Error al obtener entrenador:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nuevo entrenador
const createEntrenador = async (req, res) => {
  try {
    const { nombre, apellido, email, password, especialidad, experiencia, descripcion, foto_url, deportes } = req.body;

    // Verificar si el email ya existe
    const existingUser = await Usuario.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado'
      });
    }

    // Hash de la contraseña
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 12);

    // Crear usuario
    const usuario = await Usuario.create({
      nombre,
      apellido,
      email,
      contrasena: hashedPassword,
      rol: 'ENTRENADOR'
    });

    // Crear entrenador
    const entrenador = await Entrenador.create({
      id_usuario: usuario.id_usuario,
      especialidad: especialidad || null,
      experiencia: experiencia || null,
      descripcion: descripcion || null,
      foto_url: foto_url || null
    });

    // Asignar deportes si se proporcionan
    if (deportes && deportes.length > 0) {
      const deportesData = deportes.map(deporteId => ({
        id_entrenador: entrenador.id_entrenador,
        id_deporte: deporteId
      }));
      await Entrenador_Deporte.bulkCreate(deportesData);
    }

    res.status(201).json({
      success: true,
      message: 'Entrenador creado exitosamente',
      data: { entrenador, usuario }
    });
  } catch (error) {
    console.error('Error al crear entrenador:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar entrenador
const updateEntrenador = async (req, res) => {
  try {
    const { id } = req.params;
    const { especialidad, experiencia, descripcion, foto_url, deportes } = req.body;

    const entrenador = await Entrenador.findByPk(id);
    if (!entrenador) {
      return res.status(404).json({
        success: false,
        message: 'Entrenador no encontrado'
      });
    }

    await entrenador.update({
      especialidad,
      experiencia,
      descripcion,
      foto_url
    });

    // Actualizar deportes si se proporcionan
    if (deportes) {
      // Eliminar deportes existentes
      await Entrenador_Deporte.destroy({
        where: { id_entrenador: id }
      });

      // Crear nuevos deportes
      if (deportes.length > 0) {
        const deportesData = deportes.map(deporteId => ({
          id_entrenador: id,
          id_deporte: deporteId
        }));
        await Entrenador_Deporte.bulkCreate(deportesData);
      }
    }

    res.json({
      success: true,
      message: 'Entrenador actualizado exitosamente',
      data: { entrenador }
    });
  } catch (error) {
    console.error('Error al actualizar entrenador:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar entrenador
const deleteEntrenador = async (req, res) => {
  try {
    const { id } = req.params;

    const entrenador = await Entrenador.findByPk(id);
    if (!entrenador) {
      return res.status(404).json({
        success: false,
        message: 'Entrenador no encontrado'
      });
    }

    // Verificar si tiene actividades activas
    const actividadesActivas = await CatalogoActividades.count({
      where: { id_entrenador: id, estado: 'EN_CURSO' }
    });

    if (actividadesActivas > 0) {
      return res.status(400).json({
        success: false,
        message: 'No se puede eliminar el entrenador porque tiene actividades activas'
      });
    }

    // Eliminar usuario asociado
    await Usuario.destroy({
      where: { id_usuario: entrenador.id_usuario }
    });

    res.json({
      success: true,
      message: 'Entrenador eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar entrenador:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener estadísticas del entrenador
const getEntrenadorStats = async (req, res) => {
  try {
    const { id } = req.params;

    const entrenador = await Entrenador.findByPk(id);
    if (!entrenador) {
      return res.status(404).json({
        success: false,
        message: 'Entrenador no encontrado'
      });
    }

    const stats = {
      totalActividades: await CatalogoActividades.count({ where: { id_entrenador: id } }),
      actividadesEnCurso: await CatalogoActividades.count({ where: { id_entrenador: id, estado: 'EN_CURSO' } }),
      actividadesFinalizadas: await CatalogoActividades.count({ where: { id_entrenador: id, estado: 'FINALIZADO' } }),
      totalResenas: await Reseña.count({ where: { id_entrenador: id } }),
      promedioCalificacion: await Reseña.findOne({
        where: { id_entrenador: id },
        attributes: [
          [require('sequelize').fn('AVG', require('sequelize').col('calificacion')), 'promedio']
        ],
        raw: true
      }),
      totalHorarios: await Horario.count({ where: { id_entrenador: id } }),
      deportesEspecializados: await Entrenador_Deporte.count({ where: { id_entrenador: id } })
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas del entrenador:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllEntrenadores,
  getEntrenadorById,
  createEntrenador,
  updateEntrenador,
  deleteEntrenador,
  getEntrenadorStats
};

