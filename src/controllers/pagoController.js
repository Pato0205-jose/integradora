const { Pago, Reserva, Cliente, Usuario, Sesion } = require('../models');

// Obtener todos los pagos
const getAllPagos = async (req, res) => {
  try {
    const { page = 1, limit = 10, estado, metodo, fecha_inicio, fecha_fin } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (estado) {
      whereClause.estado = estado;
    }
    if (metodo) {
      whereClause.metodo = metodo;
    }
    if (fecha_inicio && fecha_fin) {
      whereClause.fecha_pago = {
        [require('sequelize').Op.between]: [fecha_inicio, fecha_fin]
      };
    }

    const { count, rows } = await Pago.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fecha_pago', 'DESC']],
      include: [
        {
          model: Reserva,
          attributes: ['id_reserva', 'estado', 'fecha_reserva'],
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
              model: Sesion,
              attributes: ['id_sesion', 'fecha', 'cupos_disponibles']
            }
          ]
        }
      ]
    });

    res.json({
      success: true,
      data: {
        pagos: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener pagos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener un pago por ID
const getPagoById = async (req, res) => {
  try {
    const { id } = req.params;

    const pago = await Pago.findByPk(id, {
      include: [
        {
          model: Reserva,
          attributes: ['id_reserva', 'estado', 'fecha_reserva'],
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
              model: Sesion,
              attributes: ['id_sesion', 'fecha', 'cupos_disponibles']
            }
          ]
        }
      ]
    });

    if (!pago) {
      return res.status(404).json({
        success: false,
        message: 'Pago no encontrado'
      });
    }

    res.json({
      success: true,
      data: { pago }
    });
  } catch (error) {
    console.error('Error al obtener pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nuevo pago
const createPago = async (req, res) => {
  try {
    const { id_reserva, monto, metodo } = req.body;

    // Verificar que la reserva existe
    const reserva = await Reserva.findByPk(id_reserva);
    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    // Verificar que no existe ya un pago para esta reserva
    const pagoExistente = await Pago.findOne({
      where: { id_reserva }
    });

    if (pagoExistente) {
      return res.status(409).json({
        success: false,
        message: 'Ya existe un pago para esta reserva'
      });
    }

    const pago = await Pago.create({
      id_reserva,
      monto,
      metodo: metodo || 'TARJETA',
      estado: 'PENDIENTE'
    });

    res.status(201).json({
      success: true,
      message: 'Pago creado exitosamente',
      data: { pago }
    });
  } catch (error) {
    console.error('Error al crear pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar pago
const updatePago = async (req, res) => {
  try {
    const { id } = req.params;
    const { monto, metodo, estado } = req.body;

    const pago = await Pago.findByPk(id);
    if (!pago) {
      return res.status(404).json({
        success: false,
        message: 'Pago no encontrado'
      });
    }

    const updateData = {};
    if (monto !== undefined) updateData.monto = monto;
    if (metodo !== undefined) updateData.metodo = metodo;
    if (estado !== undefined) {
      updateData.estado = estado;
      if (estado === 'COMPLETADO') {
        updateData.fecha_pago = new Date();
      }
    }

    await pago.update(updateData);

    res.json({
      success: true,
      message: 'Pago actualizado exitosamente',
      data: { pago }
    });
  } catch (error) {
    console.error('Error al actualizar pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar pago
const deletePago = async (req, res) => {
  try {
    const { id } = req.params;

    const pago = await Pago.findByPk(id);
    if (!pago) {
      return res.status(404).json({
        success: false,
        message: 'Pago no encontrado'
      });
    }

    // Verificar que el pago no esté completado
    if (pago.estado === 'COMPLETADO') {
      return res.status(400).json({
        success: false,
        message: 'No se puede eliminar un pago completado'
      });
    }

    await pago.destroy();

    res.json({
      success: true,
      message: 'Pago eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Procesar pago (marcar como completado)
const procesarPago = async (req, res) => {
  try {
    const { id } = req.params;

    const pago = await Pago.findByPk(id);
    if (!pago) {
      return res.status(404).json({
        success: false,
        message: 'Pago no encontrado'
      });
    }

    if (pago.estado === 'COMPLETADO') {
      return res.status(400).json({
        success: false,
        message: 'El pago ya está completado'
      });
    }

    await pago.update({
      estado: 'COMPLETADO',
      fecha_pago: new Date()
    });

    res.json({
      success: true,
      message: 'Pago procesado exitosamente',
      data: { pago }
    });
  } catch (error) {
    console.error('Error al procesar pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener pagos por cliente
const getPagosByCliente = async (req, res) => {
  try {
    const { id_cliente } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Pago.findAndCountAll({
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fecha_pago', 'DESC']],
      include: [
        {
          model: Reserva,
          where: { id_cliente },
          attributes: ['id_reserva', 'estado', 'fecha_reserva'],
          include: [
            {
              model: Sesion,
              attributes: ['id_sesion', 'fecha']
            }
          ]
        }
      ]
    });

    res.json({
      success: true,
      data: {
        pagos: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener pagos por cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener estadísticas de pagos
const getPagosStats = async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;

    const whereClause = {};
    if (fecha_inicio && fecha_fin) {
      whereClause.fecha_pago = {
        [require('sequelize').Op.between]: [fecha_inicio, fecha_fin]
      };
    }

    const stats = {
      total: await Pago.count({ where: whereClause }),
      completados: await Pago.count({ where: { ...whereClause, estado: 'COMPLETADO' } }),
      pendientes: await Pago.count({ where: { ...whereClause, estado: 'PENDIENTE' } }),
      totalMonto: await Pago.findOne({
        where: { ...whereClause, estado: 'COMPLETADO' },
        attributes: [
          [require('sequelize').fn('SUM', require('sequelize').col('monto')), 'total']
        ],
        raw: true
      }),
      promedioMonto: await Pago.findOne({
        where: { ...whereClause, estado: 'COMPLETADO' },
        attributes: [
          [require('sequelize').fn('AVG', require('sequelize').col('monto')), 'promedio']
        ],
        raw: true
      }),
      porMetodo: {
        TARJETA: await Pago.count({ where: { ...whereClause, metodo: 'TARJETA' } }),
        EFECTIVO: await Pago.count({ where: { ...whereClause, metodo: 'EFECTIVO' } })
      },
      porMes: await Pago.findAll({
        where: { ...whereClause, estado: 'COMPLETADO' },
        attributes: [
          [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('fecha_pago'), '%Y-%m'), 'mes'],
          [require('sequelize').fn('COUNT', require('sequelize').col('id_pago')), 'cantidad'],
          [require('sequelize').fn('SUM', require('sequelize').col('monto')), 'total']
        ],
        group: [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('fecha_pago'), '%Y-%m')],
        order: [[require('sequelize').fn('DATE_FORMAT', require('sequelize').col('fecha_pago'), '%Y-%m'), 'DESC']],
        limit: 12
      })
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de pagos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  getAllPagos,
  getPagoById,
  createPago,
  updatePago,
  deletePago,
  procesarPago,
  getPagosByCliente,
  getPagosStats
};

