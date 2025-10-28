-- ==============================================
-- SISTEMA DE GESTIÓN DE ENTRENAMIENTOS DEPORTIVOS
-- Creado para MySQL / phpMyAdmin
-- ==============================================

CREATE DATABASE IF NOT EXISTS appdeporte;
USE appdeporte;

-- ===========================
-- TABLA: Usuario
-- ===========================
CREATE TABLE Usuario (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100),
  apellido VARCHAR(100),
  email VARCHAR(255),
  contrasena VARCHAR(255),
  rol ENUM('CLIENTE', 'ENTRENADOR'),
  creado_en DATETIME
);

-- ===========================
-- TABLA: Entrenador
-- ===========================
CREATE TABLE Entrenador (
  id_entrenador INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT,
  especialidad VARCHAR(100),
  experiencia INT,
  descripcion TEXT,
  foto_url VARCHAR(255),
  FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario)
);

-- ===========================
-- TABLA: Cliente
-- ===========================
CREATE TABLE Cliente (
  id_cliente INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT,
  telefono VARCHAR(20),
  direccion VARCHAR(255),
  fecha_registro DATETIME,
  FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario)
);

-- ===========================
-- TABLA: Deporte
-- ===========================
CREATE TABLE Deporte (
  id_deporte INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100),
  descripcion TEXT,
  nivel ENUM('PRINCIPIANTE', 'INTERMEDIO', 'AVANZADO')
);

-- ===========================
-- TABLA: CatalogoEntrenamiento
-- ===========================
CREATE TABLE CatalogoEntrenamiento (
  id_catalogo INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100),
  descripcion TEXT,
  nivel ENUM('BASICO', 'INTERMEDIO', 'AVANZADO')
);

-- ===========================
-- TABLA: CatalogoActividades
-- ===========================
CREATE TABLE CatalogoActividades (
  id_actividad INT AUTO_INCREMENT PRIMARY KEY,
  id_entrenador INT,
  id_cliente INT,
  id_deporte INT,
  id_catalogo INT,
  fecha_inicio DATETIME,
  fecha_fin DATETIME,
  estado ENUM('EN_CURSO', 'FINALIZADO', 'PENDIENTE'),
  notas TEXT,
  FOREIGN KEY (id_entrenador) REFERENCES Entrenador(id_entrenador),
  FOREIGN KEY (id_cliente) REFERENCES Cliente(id_cliente),
  FOREIGN KEY (id_deporte) REFERENCES Deporte(id_deporte),
  FOREIGN KEY (id_catalogo) REFERENCES CatalogoEntrenamiento(id_catalogo)
);

-- ===========================
-- TABLA: Horario
-- ===========================
CREATE TABLE Horario (
  id_horario INT AUTO_INCREMENT PRIMARY KEY,
  id_entrenador INT,
  dia ENUM('LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO'),
  hora_inicio TIME,
  hora_fin TIME,
  FOREIGN KEY (id_entrenador) REFERENCES Entrenador(id_entrenador)
);

-- ===========================
-- TABLA: CalendarioDisponibilidad
-- ===========================
CREATE TABLE CalendarioDisponibilidad (
  id_disponibilidad INT AUTO_INCREMENT PRIMARY KEY,
  id_entrenador INT,
  fecha DATE,
  hora_inicio TIME,
  hora_fin TIME,
  disponible BOOLEAN,
  FOREIGN KEY (id_entrenador) REFERENCES Entrenador(id_entrenador)
);

-- ===========================
-- TABLA: Sesion
-- ===========================
CREATE TABLE Sesion (
  id_sesion INT AUTO_INCREMENT PRIMARY KEY,
  id_horario INT,
  fecha DATE,
  cupos_disponibles INT,
  FOREIGN KEY (id_horario) REFERENCES Horario(id_horario)
);

-- ===========================
-- TABLA: Reserva
-- ===========================
CREATE TABLE Reserva (
  id_reserva INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente INT,
  id_sesion INT,
  estado ENUM('PENDIENTE','CONFIRMADA','CANCELADA'),
  fecha_reserva DATETIME,
  FOREIGN KEY (id_cliente) REFERENCES Cliente(id_cliente),
  FOREIGN KEY (id_sesion) REFERENCES Sesion(id_sesion)
);

-- ===========================
-- TABLA: Pago
-- ===========================
CREATE TABLE Pago (
  id_pago INT AUTO_INCREMENT PRIMARY KEY,
  id_reserva INT,
  monto DECIMAL(10,2),
  metodo ENUM('TARJETA','EFECTIVO'),
  estado ENUM('PENDIENTE','COMPLETADO'),
  fecha_pago DATETIME,
  FOREIGN KEY (id_reserva) REFERENCES Reserva(id_reserva)
);

-- ===========================
-- TABLA: Reseña
-- ===========================
CREATE TABLE Reseña (
  id_reseña INT AUTO_INCREMENT PRIMARY KEY,
  id_reserva INT,
  id_cliente INT,
  id_entrenador INT,
  calificacion INT,
  comentario TEXT,
  fecha_reseña DATETIME,
  FOREIGN KEY (id_reserva) REFERENCES Reserva(id_reserva),
  FOREIGN KEY (id_cliente) REFERENCES Cliente(id_cliente),
  FOREIGN KEY (id_entrenador) REFERENCES Entrenador(id_entrenador)
);

-- ===========================
-- TABLA: Comentario
-- ===========================
CREATE TABLE Comentario (
  id_comentario INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente INT,
  id_reseña INT,
  contenido TEXT,
  fecha_comentario DATETIME,
  FOREIGN KEY (id_cliente) REFERENCES Cliente(id_cliente),
  FOREIGN KEY (id_reseña) REFERENCES Reseña(id_reseña)
);

-- ===========================
-- TABLA: RetroalimentacionApp
-- ===========================
CREATE TABLE RetroalimentacionApp (
  id_feedback INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT,
  mensaje TEXT,
  tipo ENUM('SUGERENCIA','REPORTE_ERROR'),
  fecha_feedback DATETIME,
  FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario)
);

-- ===========================
-- TABLA: Notificacion
-- ===========================
CREATE TABLE Notificacion (
  id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT,
  mensaje TEXT,
  tipo ENUM('RESERVA','PAGO','GENERAL'),
  leido BOOLEAN,
  fecha_envio DATETIME,
  FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario)
);

-- ===========================
-- TABLA: Entrenador_Deporte
-- ===========================
CREATE TABLE Entrenador_Deporte (
  id_entrenador INT,
  id_deporte INT,
  PRIMARY KEY (id_entrenador, id_deporte),
  FOREIGN KEY (id_entrenador) REFERENCES Entrenador(id_entrenador),
  FOREIGN KEY (id_deporte) REFERENCES Deporte(id_deporte)
);

-- ===========================
-- DATOS DE PRUEBA
-- ===========================

-- Insertar deportes
INSERT INTO Deporte (nombre, descripcion, nivel) VALUES
('Fútbol', 'Deporte de equipo con balón', 'PRINCIPIANTE'),
('Básquetbol', 'Deporte de equipo con canasta', 'INTERMEDIO'),
('Tenis', 'Deporte individual con raqueta', 'AVANZADO'),
('Natación', 'Deporte acuático', 'PRINCIPIANTE'),
('Atletismo', 'Deporte de pista y campo', 'INTERMEDIO');

-- Insertar catálogo de entrenamientos
INSERT INTO CatalogoEntrenamiento (nombre, descripcion, nivel) VALUES
('Entrenamiento Básico', 'Rutina básica para principiantes', 'BASICO'),
('Entrenamiento Intermedio', 'Rutina intermedia para deportistas', 'INTERMEDIO'),
('Entrenamiento Avanzado', 'Rutina avanzada para expertos', 'AVANZADO'),
('Entrenamiento de Resistencia', 'Enfoque en resistencia cardiovascular', 'INTERMEDIO'),
('Entrenamiento de Fuerza', 'Enfoque en desarrollo muscular', 'AVANZADO');

-- Insertar usuarios de prueba
INSERT INTO Usuario (nombre, apellido, email, contrasena, rol, creado_en) VALUES
('Juan', 'Pérez', 'juan@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8K8K8K8K', 'CLIENTE', NOW()),
('María', 'García', 'maria@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8K8K8K8K', 'CLIENTE', NOW()),
('Carlos', 'López', 'carlos@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8K8K8K8K', 'ENTRENADOR', NOW()),
('Ana', 'Martínez', 'ana@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8K8K8K8K', 'ENTRENADOR', NOW());

-- Insertar clientes
INSERT INTO Cliente (id_usuario, telefono, direccion, fecha_registro) VALUES
(1, '+1234567890', 'Calle 123, Ciudad', NOW()),
(2, '+0987654321', 'Avenida 456, Ciudad', NOW());

-- Insertar entrenadores
INSERT INTO Entrenador (id_usuario, especialidad, experiencia, descripcion, foto_url) VALUES
(3, 'Fútbol y Atletismo', 5, 'Especialista en deportes de equipo y resistencia', 'https://example.com/carlos.jpg'),
(4, 'Natación y Tenis', 8, 'Instructora certificada en deportes acuáticos y de raqueta', 'https://example.com/ana.jpg');

-- Asignar deportes a entrenadores
INSERT INTO Entrenador_Deporte (id_entrenador, id_deporte) VALUES
(1, 1), -- Carlos - Fútbol
(1, 5), -- Carlos - Atletismo
(2, 4), -- Ana - Natación
(2, 3); -- Ana - Tenis

-- Insertar horarios de ejemplo
INSERT INTO Horario (id_entrenador, dia, hora_inicio, hora_fin) VALUES
(1, 'LUNES', '09:00:00', '11:00:00'),
(1, 'MIERCOLES', '09:00:00', '11:00:00'),
(1, 'VIERNES', '09:00:00', '11:00:00'),
(2, 'MARTES', '14:00:00', '16:00:00'),
(2, 'JUEVES', '14:00:00', '16:00:00'),
(2, 'SABADO', '10:00:00', '12:00:00');

-- Insertar sesiones de ejemplo
INSERT INTO Sesion (id_horario, fecha, cupos_disponibles) VALUES
(1, '2024-01-15', 10),
(2, '2024-01-17', 8),
(3, '2024-01-19', 12),
(4, '2024-01-16', 6),
(5, '2024-01-18', 8),
(6, '2024-01-20', 10);

-- Insertar actividades de ejemplo
INSERT INTO CatalogoActividades (id_entrenador, id_cliente, id_deporte, id_catalogo, fecha_inicio, fecha_fin, estado, notas) VALUES
(1, 1, 1, 1, '2024-01-15 09:00:00', '2024-01-15 11:00:00', 'EN_CURSO', 'Primera sesión de fútbol'),
(2, 2, 4, 2, '2024-01-16 14:00:00', '2024-01-16 16:00:00', 'PENDIENTE', 'Sesión de natación intermedia');

-- Insertar reservas de ejemplo
INSERT INTO Reserva (id_cliente, id_sesion, estado, fecha_reserva) VALUES
(1, 1, 'CONFIRMADA', NOW()),
(2, 4, 'PENDIENTE', NOW());

-- Insertar pagos de ejemplo
INSERT INTO Pago (id_reserva, monto, metodo, estado, fecha_pago) VALUES
(1, 25.00, 'TARJETA', 'COMPLETADO', NOW()),
(2, 30.00, 'EFECTIVO', 'PENDIENTE', NOW());

-- Insertar reseñas de ejemplo
INSERT INTO Reseña (id_reserva, id_cliente, id_entrenador, calificacion, comentario, fecha_reseña) VALUES
(1, 1, 1, 5, 'Excelente entrenamiento, muy profesional', NOW());

-- Insertar comentarios de ejemplo
INSERT INTO Comentario (id_cliente, id_reseña, contenido, fecha_comentario) VALUES
(2, 1, 'Estoy de acuerdo, muy buen entrenador', NOW());

-- Insertar notificaciones de ejemplo
INSERT INTO Notificacion (id_usuario, mensaje, tipo, leido, fecha_envio) VALUES
(1, 'Tu reserva ha sido confirmada', 'RESERVA', false, NOW()),
(2, 'Tienes una nueva sesión disponible', 'GENERAL', false, NOW());

-- Insertar retroalimentación de ejemplo
INSERT INTO RetroalimentacionApp (id_usuario, mensaje, tipo, fecha_feedback) VALUES
(1, 'La aplicación funciona muy bien', 'SUGERENCIA', NOW()),
(2, 'Me gustaría ver más deportes disponibles', 'SUGERENCIA', NOW());

-- Mostrar mensaje de éxito
SELECT 'Base de datos appdeporte creada exitosamente con datos de prueba' AS mensaje;

