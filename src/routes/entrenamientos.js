const express = require('express');
const router = express.Router();
const {
  getAllEntrenamientos,
  getEntrenamientoById,
  createEntrenamiento,
  updateEntrenamiento,
  deleteEntrenamiento,
  asignarEntrenamientoACliente,
  actualizarProgresoEntrenamiento
} = require('../controllers/entrenamientoController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validate, entrenamientoSchema } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     Entrenamiento:
 *       type: object
 *       required:
 *         - nombre
 *       properties:
 *         id_entrenamiento:
 *           type: integer
 *           description: ID único del entrenamiento
 *         nombre:
 *           type: string
 *           maxLength: 100
 *           description: Nombre del entrenamiento
 *         descripcion:
 *           type: string
 *           description: Descripción del entrenamiento
 *         nivel:
 *           type: string
 *           maxLength: 50
 *           description: Nivel de dificultad
 *         duracion_dias:
 *           type: integer
 *           minimum: 1
 *           description: Duración en días
 *         actividades:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               id_deporte:
 *                 type: integer
 *               detalle_actividad:
 *                 type: string
 *               orden_ejecucion:
 *                 type: integer
 *     
 *     AsignacionEntrenamiento:
 *       type: object
 *       required:
 *         - id_cliente
 *         - id_entrenamiento
 *       properties:
 *         id_cliente:
 *           type: integer
 *         id_entrenamiento:
 *           type: integer
 *         fecha_asignacion:
 *           type: string
 *           format: date-time
 *         progreso:
 *           type: number
 *           format: decimal
 *           minimum: 0
 *           maximum: 100
 */

/**
 * @swagger
 * /api/entrenamientos:
 *   get:
 *     summary: Obtener todos los entrenamientos
 *     tags: [Entrenamientos]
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
 *         description: Filtrar por nivel
 *     responses:
 *       200:
 *         description: Lista de entrenamientos obtenida exitosamente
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
 *                     entrenamientos:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Entrenamiento'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', getAllEntrenamientos);

/**
 * @swagger
 * /api/entrenamientos/{id}:
 *   get:
 *     summary: Obtener un entrenamiento por ID
 *     tags: [Entrenamientos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del entrenamiento
 *     responses:
 *       200:
 *         description: Entrenamiento obtenido exitosamente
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
 *                     entrenamiento:
 *                       $ref: '#/components/schemas/Entrenamiento'
 *       404:
 *         description: Entrenamiento no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', getEntrenamientoById);

/**
 * @swagger
 * /api/entrenamientos:
 *   post:
 *     summary: Crear nuevo entrenamiento
 *     tags: [Entrenamientos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Entrenamiento'
 *           example:
 *             nombre: "Entrenamiento de Fuerza"
 *             descripcion: "Programa de entrenamiento de fuerza para principiantes"
 *             nivel: "Principiante"
 *             duracion_dias: 30
 *             actividades:
 *               - id_deporte: 1
 *                 detalle_actividad: "Calentamiento y estiramiento"
 *                 orden_ejecucion: 1
 *               - id_deporte: 2
 *                 detalle_actividad: "Ejercicios de fuerza básicos"
 *                 orden_ejecucion: 2
 *     responses:
 *       201:
 *         description: Entrenamiento creado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, requireRole(['entrenador']), validate(entrenamientoSchema), createEntrenamiento);

/**
 * @swagger
 * /api/entrenamientos/{id}:
 *   put:
 *     summary: Actualizar entrenamiento
 *     tags: [Entrenamientos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del entrenamiento
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Entrenamiento'
 *     responses:
 *       200:
 *         description: Entrenamiento actualizado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Entrenamiento no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, requireRole(['entrenador']), validate(entrenamientoSchema), updateEntrenamiento);

/**
 * @swagger
 * /api/entrenamientos/{id}:
 *   delete:
 *     summary: Eliminar entrenamiento
 *     tags: [Entrenamientos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del entrenamiento
 *     responses:
 *       200:
 *         description: Entrenamiento eliminado exitosamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Entrenamiento no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, requireRole(['entrenador']), deleteEntrenamiento);

/**
 * @swagger
 * /api/entrenamientos/asignar:
 *   post:
 *     summary: Asignar entrenamiento a cliente
 *     tags: [Entrenamientos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AsignacionEntrenamiento'
 *           example:
 *             id_cliente: 1
 *             id_entrenamiento: 1
 *     responses:
 *       201:
 *         description: Entrenamiento asignado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       409:
 *         description: Entrenamiento ya asignado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/asignar', authenticateToken, requireRole(['entrenador']), asignarEntrenamientoACliente);

/**
 * @swagger
 * /api/entrenamientos/progreso:
 *   put:
 *     summary: Actualizar progreso del entrenamiento
 *     tags: [Entrenamientos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id_cliente
 *               - id_entrenamiento
 *               - progreso
 *             properties:
 *               id_cliente:
 *                 type: integer
 *               id_entrenamiento:
 *                 type: integer
 *               progreso:
 *                 type: number
 *                 format: decimal
 *                 minimum: 0
 *                 maximum: 100
 *           example:
 *             id_cliente: 1
 *             id_entrenamiento: 1
 *             progreso: 25.5
 *     responses:
 *       200:
 *         description: Progreso actualizado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Asignación no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/progreso', authenticateToken, requireRole(['entrenador', 'cliente']), actualizarProgresoEntrenamiento);

module.exports = router;

