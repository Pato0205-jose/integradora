const { Reserva, Sesion, Cliente, Pago } = require('../models');

// Obtener todas las reservas
const getAllReservas = async (req, res) => {
  try {
    const { page = 1, limit = 10, estado, id_cliente, id_sesion } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (estado) {
      whereClause.estado = estado;
    }
    if (id_cliente) {
      whereClause.id_cliente = id_cliente;
    }
    if (id_sesion) {
      whereClause.id_sesion = id_sesion;
    }

    const { count, rows } = await Reserva.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fecha_reserva', 'DESC']],
      include: [
        {
          model: Cliente,
          attributes: ['id_cliente'],
          include: [{
            model: require('../models').Usuario,
            attributes: ['nombre', 'apellido', 'email']
          }]
        },
        {
          model: Sesion,
          attributes: ['id_sesion', 'fecha', 'hora_inicio', 'hora_fin'],
          include: [
            {
              model: require('../models').Entrenador,
              attributes: ['id_entrenador'],
              include: [{
                model: require('../models').Usuario,
                attributes: ['nombre', 'apellido']
              }]
            },
            {
              model: require('../models').ClaseDeporte,
              attributes: ['nombre', 'descripcion']
            }
          ]
        },
        {
          model: Pago,
          attributes: ['id_pago', 'monto', 'metodo', 'estado', 'fecha_pago'],
          required: false
        }
      ]
    });

    res.json({
      success: true,
      data: {
        reservas: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener reservas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener una reserva por ID
const getReservaById = async (req, res) => {
  try {
    const { id } = req.params;

    const reserva = await Reserva.findByPk(id, {
      include: [
        {
          model: Cliente,
          attributes: ['id_cliente'],
          include: [{
            model: require('../models').Usuario,
            attributes: ['nombre', 'apellido', 'email']
          }]
        },
        {
          model: Sesion,
          attributes: ['id_sesion', 'fecha', 'hora_inicio', 'hora_fin', 'capacidad_max', 'cupos_disponibles'],
          include: [
            {
              model: require('../models').Entrenador,
              attributes: ['id_entrenador'],
              include: [{
                model: require('../models').Usuario,
                attributes: ['nombre', 'apellido']
              }]
            },
            {
              model: require('../models').ClaseDeporte,
              attributes: ['nombre', 'descripcion', 'duracion_min']
            }
          ]
        },
        {
          model: Pago,
          attributes: ['id_pago', 'monto', 'metodo', 'estado', 'fecha_pago'],
          required: false
        }
      ]
    });

    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    res.json({
      success: true,
      data: { reserva }
    });
  } catch (error) {
    console.error('Error al obtener reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nueva reserva
const createReserva = async (req, res) => {
  try {
    const { id_sesion } = req.body;
    const clienteId = req.user.clienteId;

    if (!clienteId) {
      return res.status(403).json({
        success: false,
        message: 'Solo los clientes pueden hacer reservas'
      });
    }

    // Verificar que la sesión existe
    const sesion = await Sesion.findByPk(id_sesion);
    if (!sesion) {
      return res.status(404).json({
        success: false,
        message: 'Sesión no encontrada'
      });
    }

    // Verificar que hay cupos disponibles
    if (sesion.cupos_disponibles <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay cupos disponibles para esta sesión'
      });
    }

    // Verificar que la sesión no haya pasado
    const ahora = new Date();
    const fechaSesion = new Date(`${sesion.fecha} ${sesion.hora_inicio}`);
    if (fechaSesion <= ahora) {
      return res.status(400).json({
        success: false,
        message: 'No se puede reservar una sesión que ya pasó'
      });
    }

    // Verificar si el cliente ya tiene una reserva para esta sesión
    const reservaExistente = await Reserva.findOne({
      where: { id_cliente: clienteId, id_sesion }
    });
    if (reservaExistente) {
      return res.status(409).json({
        success: false,
        message: 'Ya tienes una reserva para esta sesión'
      });
    }

    const reserva = await Reserva.create({
      id_cliente: clienteId,
      id_sesion,
      estado: 'Pendiente'
    });

    // Actualizar cupos disponibles
    await sesion.update({
      cupos_disponibles: sesion.cupos_disponibles - 1
    });

    res.status(201).json({
      success: true,
      message: 'Reserva creada exitosamente',
      data: { reserva }
    });
  } catch (error) {
    console.error('Error al crear reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar estado de reserva
const updateReservaEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const reserva = await Reserva.findByPk(id, {
      include: [{
        model: Sesion,
        attributes: ['cupos_disponibles']
      }]
    });

    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    // Solo entrenadores pueden cambiar el estado
    if (req.user.role !== 'entrenador') {
      return res.status(403).json({
        success: false,
        message: 'Solo los entrenadores pueden cambiar el estado de las reservas'
      });
    }

    const estadoAnterior = reserva.estado;
    await reserva.update({ estado });

    // Si se cancela una reserva confirmada, liberar cupo
    if (estadoAnterior === 'Confirmada' && estado === 'Cancelada') {
      await reserva.Sesion.update({
        cupos_disponibles: reserva.Sesion.cupos_disponibles + 1
      });
    }

    res.json({
      success: true,
      message: 'Estado de reserva actualizado exitosamente',
      data: { reserva }
    });
  } catch (error) {
    console.error('Error al actualizar estado de reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Cancelar reserva (cliente)
const cancelarReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const clienteId = req.user.clienteId;

    if (!clienteId) {
      return res.status(403).json({
        success: false,
        message: 'Solo los clientes pueden cancelar reservas'
      });
    }

    const reserva = await Reserva.findOne({
      where: { id_reserva: id, id_cliente: clienteId },
      include: [{
        model: Sesion,
        attributes: ['cupos_disponibles', 'fecha', 'hora_inicio']
      }]
    });

    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    // Verificar que la sesión no haya pasado
    const ahora = new Date();
    const fechaSesion = new Date(`${reserva.Sesion.fecha} ${reserva.Sesion.hora_inicio}`);
    if (fechaSesion <= ahora) {
      return res.status(400).json({
        success: false,
        message: 'No se puede cancelar una reserva para una sesión que ya pasó'
      });
    }

    await reserva.update({ estado: 'Cancelada' });

    // Liberar cupo
    await reserva.Sesion.update({
      cupos_disponibles: reserva.Sesion.cupos_disponibles + 1
    });

    res.json({
      success: true,
      message: 'Reserva cancelada exitosamente',
      data: { reserva }
    });
  } catch (error) {
    console.error('Error al cancelar reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllReservas,
  getReservaById,
  createReserva,
  updateReservaEstado,
  cancelarReserva
};
