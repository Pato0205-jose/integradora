const express = require('express');
const router = express.Router();
const {
  getAllEntrenadores,
  getEntrenadorById,
  createEntrenador,
  updateEntrenador,
  deleteEntrenador,
  getEntrenadorStats
} = require('../controllers/entrenadorController');
const { authenticateToken, requireRole } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     Entrenador:
 *       type: object
 *       properties:
 *         id_entrenador:
 *           type: integer
 *           description: ID único del entrenador
 *         id_usuario:
 *           type: integer
 *           description: ID del usuario asociado
 *         especialidad:
 *           type: string
 *           maxLength: 100
 *           description: Especialidad del entrenador
 *         experiencia:
 *           type: integer
 *           description: Años de experiencia
 *         descripcion:
 *           type: string
 *           description: Descripción del entrenador
 *         foto_url:
 *           type: string
 *           format: uri
 *           description: URL de la foto
 *         Usuario:
 *           type: object
 *           properties:
 *             nombre:
 *               type: string
 *             apellido:
 *               type: string
 *             email:
 *               type: string
 *             rol:
 *               type: string
 *               enum: [CLIENTE, ENTRENADOR]
 */

/**
 * @swagger
 * /api/entrenadores:
 *   get:
 *     summary: Obtener todos los entrenadores
 *     tags: [Entrenadores]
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
 *         description: Buscar por nombre, apellido, email o especialidad
 *       - in: query
 *         name: especialidad
 *         schema:
 *           type: string
 *         description: Filtrar por especialidad
 *     responses:
 *       200:
 *         description: Lista de entrenadores obtenida exitosamente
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
 *                     entrenadores:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Entrenador'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', getAllEntrenadores);

/**
 * @swagger
 * /api/entrenadores/{id}:
 *   get:
 *     summary: Obtener un entrenador por ID
 *     tags: [Entrenadores]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del entrenador
 *     responses:
 *       200:
 *         description: Entrenador obtenido exitosamente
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
 *                     entrenador:
 *                       $ref: '#/components/schemas/Entrenador'
 *       404:
 *         description: Entrenador no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', getEntrenadorById);

/**
 * @swagger
 * /api/entrenadores:
 *   post:
 *     summary: Crear nuevo entrenador
 *     tags: [Entrenadores]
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
 *               - apellido
 *               - email
 *               - password
 *             properties:
 *               nombre:
 *                 type: string
 *                 maxLength: 100
 *               apellido:
 *                 type: string
 *                 maxLength: 100
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 6
 *               especialidad:
 *                 type: string
 *                 maxLength: 100
 *               experiencia:
 *                 type: integer
 *               descripcion:
 *                 type: string
 *               foto_url:
 *                 type: string
 *                 format: uri
 *               deportes:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: IDs de deportes que puede enseñar
 *           example:
 *             nombre: "Carlos"
 *             apellido: "López"
 *             email: "carlos@example.com"
 *             password: "password123"
 *             especialidad: "Fútbol y Atletismo"
 *             experiencia: 5
 *             descripcion: "Especialista en deportes de equipo"
 *             deportes: [1, 5]
 *     responses:
 *       201:
 *         description: Entrenador creado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       409:
 *         description: Email ya registrado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, requireRole(['entrenador']), createEntrenador);

/**
 * @swagger
 * /api/entrenadores/{id}:
 *   put:
 *     summary: Actualizar entrenador
 *     tags: [Entrenadores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del entrenador
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               especialidad:
 *                 type: string
 *                 maxLength: 100
 *               experiencia:
 *                 type: integer
 *               descripcion:
 *                 type: string
 *               foto_url:
 *                 type: string
 *                 format: uri
 *               deportes:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: Entrenador actualizado exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Entrenador no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, requireRole(['entrenador']), updateEntrenador);

/**
 * @swagger
 * /api/entrenadores/{id}:
 *   delete:
 *     summary: Eliminar entrenador
 *     tags: [Entrenadores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del entrenador
 *     responses:
 *       200:
 *         description: Entrenador eliminado exitosamente
 *       400:
 *         description: No se puede eliminar porque tiene actividades activas
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Entrenador no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, requireRole(['entrenador']), deleteEntrenador);

/**
 * @swagger
 * /api/entrenadores/{id}/stats:
 *   get:
 *     summary: Obtener estadísticas del entrenador
 *     tags: [Entrenadores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del entrenador
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Entrenador no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id/stats', authenticateToken, getEntrenadorStats);

module.exports = router;

