const express = require('express');
const router = express.Router();
const {
  getAllSesiones,
  getSesionById,
  createSesion,
  updateSesion,
  deleteSesion
} = require('../controllers/sesionController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validate, sesionEntrenamientoSchema } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     SesionEntrenamiento:
 *       type: object
 *       required:
 *         - id_entrenador
 *         - id_deporte
 *         - fecha
 *         - hora_inicio
 *         - hora_fin
 *       properties:
 *         id_sesion:
 *           type: integer
 *           description: ID único de la sesión
 *         id_entrenador:
 *           type: integer
 *           description: ID del entrenador
 *         id_deporte:
 *           type: integer
 *           description: ID de la clase de deporte
 *         fecha:
 *           type: string
 *           format: date
 *           description: Fecha de la sesión
 *         hora_inicio:
 *           type: string
 *           pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *           description: Hora de inicio (HH:MM)
 *         hora_fin:
 *           type: string
 *           pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *           description: Hora de fin (HH:MM)
 *         capacidad_max:
 *           type: integer
 *           minimum: 1
 *           description: Capacidad máxima de la sesión
 *         cupos_disponibles:
 *           type: integer
 *           minimum: 0
 *           description: Cupos disponibles
 */

/**
 * @swagger
 * /api/sesiones:
 *   get:
 *     summary: Obtener todas las sesiones de entrenamiento
 *     tags: [Sesiones]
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
 *         name: fecha
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar por fecha
 *       - in: query
 *         name: id_entrenador
 *         schema:
 *           type: integer
 *         description: Filtrar por entrenador
 *       - in: query
 *         name: id_deporte
 *         schema:
 *           type: integer
 *         description: Filtrar por clase de deporte
 *     responses:
 *       200:
 *         description: Lista de sesiones obtenida exitosamente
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
 *                     sesiones:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/SesionEntrenamiento'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', getAllSesiones);

/**
 * @swagger
 * /api/sesiones/{id}:
 *   get:
 *     summary: Obtener una sesión por ID
 *     tags: [Sesiones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la sesión
 *     responses:
 *       200:
 *         description: Sesión obtenida exitosamente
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
 *                     sesion:
 *                       $ref: '#/components/schemas/SesionEntrenamiento'
 *       404:
 *         description: Sesión no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', getSesionById);

/**
 * @swagger
 * /api/sesiones:
 *   post:
 *     summary: Crear nueva sesión de entrenamiento
 *     tags: [Sesiones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SesionEntrenamiento'
 *           example:
 *             id_entrenador: 1
 *             id_deporte: 1
 *             fecha: "2024-01-15"
 *             hora_inicio: "09:00"
 *             hora_fin: "10:00"
 *             capacidad_max: 15
 *     responses:
 *       201:
 *         description: Sesión creada exitosamente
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
 *                     sesion:
 *                       $ref: '#/components/schemas/SesionEntrenamiento'
 *       400:
 *         description: Datos de entrada inválidos o entrenador no capacitado
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Entrenador o clase de deporte no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, requireRole(['entrenador']), validate(sesionEntrenamientoSchema), createSesion);

/**
 * @swagger
 * /api/sesiones/{id}:
 *   put:
 *     summary: Actualizar sesión de entrenamiento
 *     tags: [Sesiones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la sesión
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fecha:
 *                 type: string
 *                 format: date
 *               hora_inicio:
 *                 type: string
 *                 pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *               hora_fin:
 *                 type: string
 *                 pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *               capacidad_max:
 *                 type: integer
 *                 minimum: 1
 *     responses:
 *       200:
 *         description: Sesión actualizada exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Sesión no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, requireRole(['entrenador']), updateSesion);

/**
 * @swagger
 * /api/sesiones/{id}:
 *   delete:
 *     summary: Eliminar sesión de entrenamiento
 *     tags: [Sesiones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la sesión
 *     responses:
 *       200:
 *         description: Sesión eliminada exitosamente
 *       400:
 *         description: No se puede eliminar porque tiene reservas confirmadas
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Sesión no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, requireRole(['entrenador']), deleteSesion);

module.exports = router;

