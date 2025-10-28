const express = require('express');
const router = express.Router();
const {
  getAllNotificaciones,
  getNotificacionById,
  createNotificacion,
  updateNotificacion,
  deleteNotificacion,
  marcarComoLeida,
  marcarTodasComoLeidas,
  getNotificacionesNoLeidas,
  getNotificacionesStats
} = require('../controllers/notificacionController');
const { authenticateToken, requireRole } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     Notificacion:
 *       type: object
 *       properties:
 *         id_notificacion:
 *           type: integer
 *           description: ID único de la notificación
 *         id_usuario:
 *           type: integer
 *           description: ID del usuario
 *         mensaje:
 *           type: string
 *           description: Mensaje de la notificación
 *         tipo:
 *           type: string
 *           enum: [RESERVA, PAGO, GENERAL]
 *           description: Tipo de notificación
 *         leido:
 *           type: boolean
 *           description: Si la notificación ha sido leída
 *         fecha_envio:
 *           type: string
 *           format: date-time
 *           description: Fecha de envío
 *         fecha_leido:
 *           type: string
 *           format: date-time
 *           description: Fecha de lectura
 */

/**
 * @swagger
 * /api/notificaciones:
 *   get:
 *     summary: Obtener todas las notificaciones
 *     tags: [Notificaciones]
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
 *         name: id_usuario
 *         schema:
 *           type: integer
 *         description: Filtrar por usuario
 *       - in: query
 *         name: tipo
 *         schema:
 *           type: string
 *           enum: [RESERVA, PAGO, GENERAL]
 *         description: Filtrar por tipo
 *       - in: query
 *         name: leido
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado de lectura
 *     responses:
 *       200:
 *         description: Lista de notificaciones obtenida exitosamente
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
 *                     notificaciones:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Notificacion'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', authenticateToken, getAllNotificaciones);

/**
 * @swagger
 * /api/notificaciones/{id}:
 *   get:
 *     summary: Obtener una notificación por ID
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la notificación
 *     responses:
 *       200:
 *         description: Notificación obtenida exitosamente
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
 *                     notificacion:
 *                       $ref: '#/components/schemas/Notificacion'
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Notificación no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', authenticateToken, getNotificacionById);

/**
 * @swagger
 * /api/notificaciones:
 *   post:
 *     summary: Crear nueva notificación
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id_usuario
 *               - mensaje
 *             properties:
 *               id_usuario:
 *                 type: integer
 *               mensaje:
 *                 type: string
 *               tipo:
 *                 type: string
 *                 enum: [RESERVA, PAGO, GENERAL]
 *                 default: GENERAL
 *           example:
 *             id_usuario: 1
 *             mensaje: "Tu reserva ha sido confirmada"
 *             tipo: "RESERVA"
 *     responses:
 *       201:
 *         description: Notificación creada exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, requireRole(['entrenador']), createNotificacion);

/**
 * @swagger
 * /api/notificaciones/{id}:
 *   put:
 *     summary: Actualizar notificación
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la notificación
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               mensaje:
 *                 type: string
 *               tipo:
 *                 type: string
 *                 enum: [RESERVA, PAGO, GENERAL]
 *               leido:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Notificación actualizada exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Notificación no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, requireRole(['entrenador']), updateNotificacion);

/**
 * @swagger
 * /api/notificaciones/{id}:
 *   delete:
 *     summary: Eliminar notificación
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la notificación
 *     responses:
 *       200:
 *         description: Notificación eliminada exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Notificación no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, requireRole(['entrenador']), deleteNotificacion);

/**
 * @swagger
 * /api/notificaciones/{id}/leer:
 *   put:
 *     summary: Marcar notificación como leída
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la notificación
 *     responses:
 *       200:
 *         description: Notificación marcada como leída
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Notificación no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id/leer', authenticateToken, marcarComoLeida);

/**
 * @swagger
 * /api/notificaciones/usuario/{id_usuario}/leer-todas:
 *   put:
 *     summary: Marcar todas las notificaciones de un usuario como leídas
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id_usuario
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Todas las notificaciones marcadas como leídas
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.put('/usuario/:id_usuario/leer-todas', authenticateToken, marcarTodasComoLeidas);

/**
 * @swagger
 * /api/notificaciones/usuario/{id_usuario}/no-leidas:
 *   get:
 *     summary: Obtener notificaciones no leídas de un usuario
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id_usuario
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Notificaciones no leídas obtenidas exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/usuario/:id_usuario/no-leidas', authenticateToken, getNotificacionesNoLeidas);

/**
 * @swagger
 * /api/notificaciones/stats:
 *   get:
 *     summary: Obtener estadísticas de notificaciones
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id_usuario
 *         schema:
 *           type: integer
 *         description: Filtrar por usuario
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/stats', authenticateToken, getNotificacionesStats);

module.exports = router;

