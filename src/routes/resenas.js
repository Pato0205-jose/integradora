const express = require('express');
const router = express.Router();
const {
  getAllResenas,
  getResenaById,
  createResena,
  updateResena,
  deleteResena,
  getResenasStats,
  createComentario
} = require('../controllers/resenaController');
const { authenticateToken, requireRole } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     Resena:
 *       type: object
 *       properties:
 *         id_reseña:
 *           type: integer
 *           description: ID único de la reseña
 *         id_reserva:
 *           type: integer
 *           description: ID de la reserva
 *         id_cliente:
 *           type: integer
 *           description: ID del cliente
 *         id_entrenador:
 *           type: integer
 *           description: ID del entrenador
 *         calificacion:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *           description: Calificación de 1 a 5 estrellas
 *         comentario:
 *           type: string
 *           description: Comentario de la reseña
 *         fecha_reseña:
 *           type: string
 *           format: date-time
 *           description: Fecha de la reseña
 */

/**
 * @swagger
 * /api/resenas:
 *   get:
 *     summary: Obtener todas las reseñas
 *     tags: [Reseñas]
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
 *         name: id_entrenador
 *         schema:
 *           type: integer
 *         description: Filtrar por entrenador
 *       - in: query
 *         name: id_cliente
 *         schema:
 *           type: integer
 *         description: Filtrar por cliente
 *       - in: query
 *         name: calificacion
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *         description: Filtrar por calificación
 *     responses:
 *       200:
 *         description: Lista de reseñas obtenida exitosamente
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
 *                     resenas:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Resena'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', getAllResenas);

/**
 * @swagger
 * /api/resenas/{id}:
 *   get:
 *     summary: Obtener una reseña por ID
 *     tags: [Reseñas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reseña
 *     responses:
 *       200:
 *         description: Reseña obtenida exitosamente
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
 *                     resena:
 *                       $ref: '#/components/schemas/Resena'
 *       404:
 *         description: Reseña no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', getResenaById);

/**
 * @swagger
 * /api/resenas:
 *   post:
 *     summary: Crear nueva reseña
 *     tags: [Reseñas]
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
 *               - calificacion
 *             properties:
 *               id_reserva:
 *                 type: integer
 *               calificacion:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comentario:
 *                 type: string
 *           example:
 *             id_reserva: 1
 *             calificacion: 5
 *             comentario: "Excelente entrenamiento"
 *     responses:
 *       201:
 *         description: Reseña creada exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Reserva no encontrada, no confirmada o no pertenece al usuario
 *       409:
 *         description: Ya existe una reseña para esta reserva
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, requireRole(['cliente']), createResena);

/**
 * @swagger
 * /api/resenas/{id}:
 *   put:
 *     summary: Actualizar reseña
 *     tags: [Reseñas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reseña
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               calificacion:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comentario:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reseña actualizada exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Reseña no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, requireRole(['cliente']), updateResena);

/**
 * @swagger
 * /api/resenas/{id}:
 *   delete:
 *     summary: Eliminar reseña
 *     tags: [Reseñas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reseña
 *     responses:
 *       200:
 *         description: Reseña eliminada exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Reseña no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, requireRole(['cliente']), deleteResena);

/**
 * @swagger
 * /api/resenas/stats:
 *   get:
 *     summary: Obtener estadísticas de reseñas
 *     tags: [Reseñas]
 *     parameters:
 *       - in: query
 *         name: id_entrenador
 *         schema:
 *           type: integer
 *         description: Filtrar por entrenador
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *       500:
 *         description: Error interno del servidor
 */
router.get('/stats', getResenasStats);

/**
 * @swagger
 * /api/resenas/{id}/comentarios:
 *   post:
 *     summary: Crear comentario en reseña
 *     tags: [Reseñas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reseña
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id_cliente
 *               - contenido
 *             properties:
 *               id_cliente:
 *                 type: integer
 *               contenido:
 *                 type: string
 *           example:
 *             id_cliente: 1
 *             contenido: "Estoy de acuerdo con la reseña"
 *     responses:
 *       201:
 *         description: Comentario creado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Reseña no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.post('/:id/comentarios', authenticateToken, requireRole(['cliente']), createComentario);

module.exports = router;
