const express = require('express');
const router = express.Router();
const {
  getAllReservas,
  getReservaById,
  createReserva,
  updateReservaEstado,
  cancelarReserva
} = require('../controllers/reservaController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validate, reservaSchema } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     Reserva:
 *       type: object
 *       required:
 *         - id_sesion
 *       properties:
 *         id_reserva:
 *           type: integer
 *           description: ID único de la reserva
 *         id_cliente:
 *           type: integer
 *           description: ID del cliente
 *         id_sesion:
 *           type: integer
 *           description: ID de la sesión
 *         fecha_reserva:
 *           type: string
 *           format: date-time
 *           description: Fecha y hora de la reserva
 *         estado:
 *           type: string
 *           enum: [Pendiente, Confirmada, Cancelada]
 *           description: Estado de la reserva
 *     
 *     ReservaRequest:
 *       type: object
 *       required:
 *         - id_sesion
 *       properties:
 *         id_sesion:
 *           type: integer
 *           description: ID de la sesión a reservar
 *     
 *     EstadoReservaRequest:
 *       type: object
 *       required:
 *         - estado
 *       properties:
 *         estado:
 *           type: string
 *           enum: [Pendiente, Confirmada, Cancelada]
 *           description: Nuevo estado de la reserva
 */

/**
 * @swagger
 * /api/reservas:
 *   get:
 *     summary: Obtener todas las reservas
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Elementos por página
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [Pendiente, Confirmada, Cancelada]
 *         description: Filtrar por estado
 *       - in: query
 *         name: id_cliente
 *         schema:
 *           type: integer
 *         description: Filtrar por cliente
 *       - in: query
 *         name: id_sesion
 *         schema:
 *           type: integer
 *         description: Filtrar por sesión
 *     responses:
 *       200:
 *         description: Lista de reservas obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     reservas:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Reserva'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', authenticateToken, getAllReservas);

/**
 * @swagger
 * /api/reservas/{id}:
 *   get:
 *     summary: Obtener una reserva por ID
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reserva
 *     responses:
 *       200:
 *         description: Reserva obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     reserva:
 *                       $ref: '#/components/schemas/Reserva'
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Reserva no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', authenticateToken, getReservaById);

/**
 * @swagger
 * /api/reservas:
 *   post:
 *     summary: Crear nueva reserva
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReservaRequest'
 *           example:
 *             id_sesion: 1
 *     responses:
 *       201:
 *         description: Reserva creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     reserva:
 *                       $ref: '#/components/schemas/Reserva'
 *       400:
 *         description: Datos de entrada inválidos, no hay cupos disponibles, o sesión ya pasó
 *       401:
 *         description: Token no proporcionado o inválido
 *       403:
 *         description: Solo los clientes pueden hacer reservas
 *       404:
 *         description: Sesión no encontrada
 *       409:
 *         description: Ya tienes una reserva para esta sesión
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, requireRole(['cliente']), validate(reservaSchema), createReserva);

/**
 * @swagger
 * /api/reservas/{id}/estado:
 *   put:
 *     summary: Actualizar estado de reserva (solo entrenadores)
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reserva
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EstadoReservaRequest'
 *           example:
 *             estado: "Confirmada"
 *     responses:
 *       200:
 *         description: Estado de reserva actualizado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       403:
 *         description: Solo los entrenadores pueden cambiar el estado
 *       404:
 *         description: Reserva no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id/estado', authenticateToken, requireRole(['entrenador']), updateReservaEstado);

/**
 * @swagger
 * /api/reservas/{id}/cancelar:
 *   put:
 *     summary: Cancelar reserva (solo clientes)
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reserva
 *     responses:
 *       200:
 *         description: Reserva cancelada exitosamente
 *       400:
 *         description: No se puede cancelar una sesión que ya pasó
 *       401:
 *         description: Token no proporcionado o inválido
 *       403:
 *         description: Solo los clientes pueden cancelar reservas
 *       404:
 *         description: Reserva no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id/cancelar', authenticateToken, requireRole(['cliente']), cancelarReserva);

module.exports = router;

