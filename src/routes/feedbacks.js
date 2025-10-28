const express = require('express');
const router = express.Router();
const {
  getAllFeedbacks,
  getFeedbackById,
  createFeedback,
  updateFeedback,
  deleteFeedback,
  getFeedbackStats,
  getFeedbacksByTipo
} = require('../controllers/feedbackController');
const { authenticateToken } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     Feedback:
 *       type: object
 *       properties:
 *         id_feedback:
 *           type: integer
 *           description: ID único del feedback
 *         id_usuario:
 *           type: integer
 *           description: ID del usuario
 *         mensaje:
 *           type: string
 *           description: Mensaje del feedback
 *         tipo:
 *           type: string
 *           enum: [SUGERENCIA, REPORTE_ERROR]
 *           description: Tipo de feedback
 *         fecha_feedback:
 *           type: string
 *           format: date-time
 *           description: Fecha del feedback
 */

/**
 * @swagger
 * /api/feedbacks:
 *   get:
 *     summary: Obtener todos los feedbacks
 *     tags: [Feedbacks]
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
 *           enum: [SUGERENCIA, REPORTE_ERROR]
 *         description: Filtrar por tipo
 *     responses:
 *       200:
 *         description: Lista de feedbacks obtenida exitosamente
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
 *                     feedbacks:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Feedback'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', authenticateToken, getAllFeedbacks);

/**
 * @swagger
 * /api/feedbacks/{id}:
 *   get:
 *     summary: Obtener un feedback por ID
 *     tags: [Feedbacks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del feedback
 *     responses:
 *       200:
 *         description: Feedback obtenido exitosamente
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
 *                     feedback:
 *                       $ref: '#/components/schemas/Feedback'
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Feedback no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', authenticateToken, getFeedbackById);

/**
 * @swagger
 * /api/feedbacks:
 *   post:
 *     summary: Crear nuevo feedback
 *     tags: [Feedbacks]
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
 *                 enum: [SUGERENCIA, REPORTE_ERROR]
 *                 default: SUGERENCIA
 *           example:
 *             id_usuario: 1
 *             mensaje: "La aplicación funciona muy bien"
 *             tipo: "SUGERENCIA"
 *     responses:
 *       201:
 *         description: Feedback enviado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, createFeedback);

/**
 * @swagger
 * /api/feedbacks/{id}:
 *   put:
 *     summary: Actualizar feedback
 *     tags: [Feedbacks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del feedback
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
 *                 enum: [SUGERENCIA, REPORTE_ERROR]
 *     responses:
 *       200:
 *         description: Feedback actualizado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Feedback no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, updateFeedback);

/**
 * @swagger
 * /api/feedbacks/{id}:
 *   delete:
 *     summary: Eliminar feedback
 *     tags: [Feedbacks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del feedback
 *     responses:
 *       200:
 *         description: Feedback eliminado exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Feedback no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, deleteFeedback);

/**
 * @swagger
 * /api/feedbacks/stats:
 *   get:
 *     summary: Obtener estadísticas de feedback
 *     tags: [Feedbacks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/stats', authenticateToken, getFeedbackStats);

/**
 * @swagger
 * /api/feedbacks/tipo/{tipo}:
 *   get:
 *     summary: Obtener feedbacks por tipo
 *     tags: [Feedbacks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tipo
 *         required: true
 *         schema:
 *           type: string
 *           enum: [SUGERENCIA, REPORTE_ERROR]
 *         description: Tipo de feedback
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
 *         description: Feedbacks obtenidos exitosamente
 *       400:
 *         description: Tipo de feedback inválido
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.get('/tipo/:tipo', authenticateToken, getFeedbacksByTipo);

module.exports = router;

