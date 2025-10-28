const express = require('express');
const router = express.Router();
const {
  getAllPagos,
  getPagoById,
  createPago,
  updatePago,
  deletePago,
  procesarPago,
  getPagosByCliente,
  getPagosStats
} = require('../controllers/pagoController');
const { authenticateToken, requireRole } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     Pago:
 *       type: object
 *       properties:
 *         id_pago:
 *           type: integer
 *           description: ID único del pago
 *         id_reserva:
 *           type: integer
 *           description: ID de la reserva
 *         monto:
 *           type: number
 *           format: decimal
 *           description: Monto del pago
 *         metodo:
 *           type: string
 *           enum: [TARJETA, EFECTIVO]
 *           description: Método de pago
 *         estado:
 *           type: string
 *           enum: [PENDIENTE, COMPLETADO]
 *           description: Estado del pago
 *         fecha_pago:
 *           type: string
 *           format: date-time
 *           description: Fecha del pago
 */

/**
 * @swagger
 * /api/pagos:
 *   get:
 *     summary: Obtener todos los pagos
 *     tags: [Pagos]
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
 *           enum: [PENDIENTE, COMPLETADO]
 *         description: Filtrar por estado
 *       - in: query
 *         name: metodo
 *         schema:
 *           type: string
 *           enum: [TARJETA, EFECTIVO]
 *         description: Filtrar por método
 *       - in: query
 *         name: fecha_inicio
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio del filtro
 *       - in: query
 *         name: fecha_fin
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin del filtro
 *     responses:
 *       200:
 *         description: Lista de pagos obtenida exitosamente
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
 *                     pagos:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Pago'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', authenticateToken, getAllPagos);

/**
 * @swagger
 * /api/pagos/{id}:
 *   get:
 *     summary: Obtener un pago por ID
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
 *     responses:
 *       200:
 *         description: Pago obtenido exitosamente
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
 *                     pago:
 *                       $ref: '#/components/schemas/Pago'
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Pago no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', authenticateToken, getPagoById);

/**
 * @swagger
 * /api/pagos:
 *   post:
 *     summary: Crear nuevo pago
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id_reserva
 *               - monto
 *             properties:
 *               id_reserva:
 *                 type: integer
 *               monto:
 *                 type: number
 *                 format: decimal
 *               metodo:
 *                 type: string
 *                 enum: [TARJETA, EFECTIVO]
 *                 default: TARJETA
 *           example:
 *             id_reserva: 1
 *             monto: 25.00
 *             metodo: "TARJETA"
 *     responses:
 *       201:
 *         description: Pago creado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Reserva no encontrada
 *       409:
 *         description: Ya existe un pago para esta reserva
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, requireRole(['cliente']), createPago);

/**
 * @swagger
 * /api/pagos/{id}:
 *   put:
 *     summary: Actualizar pago
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               monto:
 *                 type: number
 *                 format: decimal
 *               metodo:
 *                 type: string
 *                 enum: [TARJETA, EFECTIVO]
 *               estado:
 *                 type: string
 *                 enum: [PENDIENTE, COMPLETADO]
 *     responses:
 *       200:
 *         description: Pago actualizado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Pago no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, requireRole(['entrenador']), updatePago);

/**
 * @swagger
 * /api/pagos/{id}:
 *   delete:
 *     summary: Eliminar pago
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
 *     responses:
 *       200:
 *         description: Pago eliminado exitosamente
 *       400:
 *         description: No se puede eliminar un pago completado
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Pago no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, requireRole(['entrenador']), deletePago);

/**
 * @swagger
 * /api/pagos/{id}/procesar:
 *   put:
 *     summary: Procesar pago (marcar como completado)
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
 *     responses:
 *       200:
 *         description: Pago procesado exitosamente
 *       400:
 *         description: El pago ya está completado
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Pago no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id/procesar', authenticateToken, requireRole(['entrenador']), procesarPago);

/**
 * @swagger
 * /api/pagos/cliente/{id_cliente}:
 *   get:
 *     summary: Obtener pagos por cliente
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id_cliente
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cliente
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
 *     responses:
 *       200:
 *         description: Pagos del cliente obtenidos exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/cliente/:id_cliente', authenticateToken, getPagosByCliente);

/**
 * @swagger
 * /api/pagos/stats:
 *   get:
 *     summary: Obtener estadísticas de pagos
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fecha_inicio
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio del filtro
 *       - in: query
 *         name: fecha_fin
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin del filtro
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/stats', authenticateToken, getPagosStats);

module.exports = router;

