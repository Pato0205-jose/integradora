const { Cliente, Usuario, Reserva, CatalogoActividades, Reseña, Comentario } = require('../models');

// Obtener todos los clientes
const getAllClientes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[require('sequelize').Op.or] = [
        { '$Usuario.nombre$': { [require('sequelize').Op.like]: `%${search}%` } },
        { '$Usuario.apellido$': { [require('sequelize').Op.like]: `%${search}%` } },
        { '$Usuario.email$': { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Cliente.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fecha_registro', 'DESC']],
      include: [
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'apellido', 'email', 'rol', 'creado_en']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        clientes: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener un cliente por ID
const getClienteById = async (req, res) => {
  try {
    const { id } = req.params;

    const cliente = await Cliente.findByPk(id, {
      include: [
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'apellido', 'email', 'rol', 'creado_en']
        },
        {
          model: Reserva,
          attributes: ['id_reserva', 'estado', 'fecha_reserva'],
          include: [{
            model: require('../models').Sesion,
            attributes: ['id_sesion', 'fecha', 'cupos_disponibles']
          }]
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

    if (!cliente) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    res.json({
      success: true,
      data: { cliente }
    });
  } catch (error) {
    console.error('Error al obtener cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nuevo cliente
const createCliente = async (req, res) => {
  try {
    const { nombre, apellido, email, password, telefono, direccion } = req.body;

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
      rol: 'CLIENTE'
    });

    // Crear cliente
    const cliente = await Cliente.create({
      id_usuario: usuario.id_usuario,
      telefono: telefono || null,
      direccion: direccion || null
    });

    res.status(201).json({
      success: true,
      message: 'Cliente creado exitosamente',
      data: { cliente, usuario }
    });
  } catch (error) {
    console.error('Error al crear cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar cliente
const updateCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const { telefono, direccion } = req.body;

    const cliente = await Cliente.findByPk(id);
    if (!cliente) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    await cliente.update({
      telefono,
      direccion
    });

    res.json({
      success: true,
      message: 'Cliente actualizado exitosamente',
      data: { cliente }
    });
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar cliente
const deleteCliente = async (req, res) => {
  try {
    const { id } = req.params;

    const cliente = await Cliente.findByPk(id);
    if (!cliente) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    // Verificar si tiene reservas activas
    const reservasActivas = await Reserva.count({
      where: { id_cliente: id, estado: 'CONFIRMADA' }
    });

    if (reservasActivas > 0) {
      return res.status(400).json({
        success: false,
        message: 'No se puede eliminar el cliente porque tiene reservas activas'
      });
    }

    // Eliminar usuario asociado
    await Usuario.destroy({
      where: { id_usuario: cliente.id_usuario }
    });

    res.json({
      success: true,
      message: 'Cliente eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener estadísticas del cliente
const getClienteStats = async (req, res) => {
  try {
    const { id } = req.params;

    const cliente = await Cliente.findByPk(id);
    if (!cliente) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    const stats = {
      totalReservas: await Reserva.count({ where: { id_cliente: id } }),
      reservasConfirmadas: await Reserva.count({ where: { id_cliente: id, estado: 'CONFIRMADA' } }),
      reservasPendientes: await Reserva.count({ where: { id_cliente: id, estado: 'PENDIENTE' } }),
      reservasCanceladas: await Reserva.count({ where: { id_cliente: id, estado: 'CANCELADA' } }),
      totalActividades: await CatalogoActividades.count({ where: { id_cliente: id } }),
      actividadesEnCurso: await CatalogoActividades.count({ where: { id_cliente: id, estado: 'EN_CURSO' } }),
      totalResenas: await Reseña.count({ where: { id_cliente: id } }),
      promedioCalificacion: await Reseña.findOne({
        where: { id_cliente: id },
        attributes: [
          [require('sequelize').fn('AVG', require('sequelize').col('calificacion')), 'promedio']
        ],
        raw: true
      })
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas del cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllClientes,
  getClienteById,
  createCliente,
  updateCliente,
  deleteCliente,
  getClienteStats
};

