const express = require('express');
const router = express.Router();
const {
  getAllDeportes,
  getDeporteById,
  createDeporte,
  updateDeporte,
  deleteDeporte,
  getDeporteStats,
  asignarDeporteAEntrenador
} = require('../controllers/deporteController');
const { authenticateToken, requireRole } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     Deporte:
 *       type: object
 *       properties:
 *         id_deporte:
 *           type: integer
 *           description: ID único del deporte
 *         nombre:
 *           type: string
 *           maxLength: 100
 *           description: Nombre del deporte
 *         descripcion:
 *           type: string
 *           description: Descripción del deporte
 *         nivel:
 *           type: string
 *           enum: [PRINCIPIANTE, INTERMEDIO, AVANZADO]
 *           description: Nivel de dificultad
 */

/**
 * @swagger
 * /api/deportes:
 *   get:
 *     summary: Obtener todos los deportes
 *     tags: [Deportes]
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
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por nombre o descripción
 *       - in: query
 *         name: nivel
 *         schema:
 *           type: string
 *           enum: [PRINCIPIANTE, INTERMEDIO, AVANZADO]
 *         description: Filtrar por nivel
 *     responses:
 *       200:
 *         description: Lista de deportes obtenida exitosamente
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
 *                     deportes:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Deporte'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', getAllDeportes);

/**
 * @swagger
 * /api/deportes/{id}:
 *   get:
 *     summary: Obtener un deporte por ID
 *     tags: [Deportes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del deporte
 *     responses:
 *       200:
 *         description: Deporte obtenido exitosamente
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
 *                     deporte:
 *                       $ref: '#/components/schemas/Deporte'
 *       404:
 *         description: Deporte no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', getDeporteById);

/**
 * @swagger
 * /api/deportes:
 *   post:
 *     summary: Crear nuevo deporte
 *     tags: [Deportes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *             properties:
 *               nombre:
 *                 type: string
 *                 maxLength: 100
 *               descripcion:
 *                 type: string
 *               nivel:
 *                 type: string
 *                 enum: [PRINCIPIANTE, INTERMEDIO, AVANZADO]
 *           example:
 *             nombre: "Fútbol"
 *             descripcion: "Deporte de equipo con balón"
 *             nivel: "PRINCIPIANTE"
 *     responses:
 *       201:
 *         description: Deporte creado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, requireRole(['entrenador']), createDeporte);

/**
 * @swagger
 * /api/deportes/{id}:
 *   put:
 *     summary: Actualizar deporte
 *     tags: [Deportes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del deporte
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 maxLength: 100
 *               descripcion:
 *                 type: string
 *               nivel:
 *                 type: string
 *                 enum: [PRINCIPIANTE, INTERMEDIO, AVANZADO]
 *     responses:
 *       200:
 *         description: Deporte actualizado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Deporte no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, requireRole(['entrenador']), updateDeporte);

/**
 * @swagger
 * /api/deportes/{id}:
 *   delete:
 *     summary: Eliminar deporte
 *     tags: [Deportes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del deporte
 *     responses:
 *       200:
 *         description: Deporte eliminado exitosamente
 *       400:
 *         description: No se puede eliminar porque tiene actividades asociadas
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Deporte no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, requireRole(['entrenador']), deleteDeporte);

/**
 * @swagger
 * /api/deportes/{id}/stats:
 *   get:
 *     summary: Obtener estadísticas del deporte
 *     tags: [Deportes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del deporte
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *       404:
 *         description: Deporte no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id/stats', getDeporteStats);

/**
 * @swagger
 * /api/deportes/asignar:
 *   post:
 *     summary: Asignar deporte a entrenador
 *     tags: [Deportes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id_entrenador
 *               - id_deporte
 *             properties:
 *               id_entrenador:
 *                 type: integer
 *               id_deporte:
 *                 type: integer
 *           example:
 *             id_entrenador: 1
 *             id_deporte: 1
 *     responses:
 *       201:
 *         description: Deporte asignado al entrenador exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       409:
 *         description: El entrenador ya está asignado a este deporte
 *       500:
 *         description: Error interno del servidor
 */
router.post('/asignar', authenticateToken, requireRole(['entrenador']), asignarDeporteAEntrenador);

module.exports = router;

