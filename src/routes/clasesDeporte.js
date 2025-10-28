const express = require('express');
const router = express.Router();
const {
  getAllClasesDeporte,
  getClaseDeporteById,
  createClaseDeporte,
  updateClaseDeporte,
  deleteClaseDeporte
} = require('../controllers/claseDeporteController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validate, claseDeporteSchema } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     ClaseDeporte:
 *       type: object
 *       required:
 *         - nombre
 *       properties:
 *         id_deporte:
 *           type: integer
 *           description: ID único de la clase de deporte
 *         nombre:
 *           type: string
 *           maxLength: 100
 *           description: Nombre de la clase
 *         descripcion:
 *           type: string
 *           description: Descripción de la clase
 *         duracion_min:
 *           type: integer
 *           minimum: 1
 *           description: Duración en minutos
 */

/**
 * @swagger
 * /api/clases-deporte:
 *   get:
 *     summary: Obtener todas las clases de deporte
 *     tags: [Clases Deporte]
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
 *     responses:
 *       200:
 *         description: Lista de clases de deporte obtenida exitosamente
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
 *                     clases:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ClaseDeporte'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', getAllClasesDeporte);

/**
 * @swagger
 * /api/clases-deporte/{id}:
 *   get:
 *     summary: Obtener una clase de deporte por ID
 *     tags: [Clases Deporte]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la clase de deporte
 *     responses:
 *       200:
 *         description: Clase de deporte obtenida exitosamente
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
 *                     clase:
 *                       $ref: '#/components/schemas/ClaseDeporte'
 *       404:
 *         description: Clase de deporte no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', getClaseDeporteById);

/**
 * @swagger
 * /api/clases-deporte:
 *   post:
 *     summary: Crear nueva clase de deporte
 *     tags: [Clases Deporte]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ClaseDeporte'
 *           example:
 *             nombre: "Yoga"
 *             descripcion: "Clase de yoga para principiantes"
 *             duracion_min: 60
 *     responses:
 *       201:
 *         description: Clase de deporte creada exitosamente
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
 *                     clase:
 *                       $ref: '#/components/schemas/ClaseDeporte'
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, requireRole(['entrenador']), validate(claseDeporteSchema), createClaseDeporte);

/**
 * @swagger
 * /api/clases-deporte/{id}:
 *   put:
 *     summary: Actualizar clase de deporte
 *     tags: [Clases Deporte]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la clase de deporte
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ClaseDeporte'
 *     responses:
 *       200:
 *         description: Clase de deporte actualizada exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Clase de deporte no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, requireRole(['entrenador']), validate(claseDeporteSchema), updateClaseDeporte);

/**
 * @swagger
 * /api/clases-deporte/{id}:
 *   delete:
 *     summary: Eliminar clase de deporte
 *     tags: [Clases Deporte]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la clase de deporte
 *     responses:
 *       200:
 *         description: Clase de deporte eliminada exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Clase de deporte no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, requireRole(['entrenador']), deleteClaseDeporte);

module.exports = router;

