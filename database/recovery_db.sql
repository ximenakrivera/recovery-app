-- ================================================
-- RECOVERY APP — Base de Datos
-- Sistema de Rehabilitación de Lesiones Musculares
-- ================================================

CREATE DATABASE IF NOT EXISTS recovery_db;
USE recovery_db;

-- Tabla base de todos los usuarios
CREATE TABLE usuarios (
  idUsuario    VARCHAR(36)  PRIMARY KEY,
  nombre       VARCHAR(100) NOT NULL,
  email        VARCHAR(150) NOT NULL UNIQUE,
  password     VARCHAR(255) NOT NULL,
  rol          ENUM('PACIENTE','FISIOTERAPEUTA') NOT NULL,
  telefono     VARCHAR(15)
);

-- Fisioterapeutas
CREATE TABLE fisioterapeutas (
  idFisio       VARCHAR(36)  PRIMARY KEY,
  idUsuario     VARCHAR(36)  NOT NULL,
  cedula        VARCHAR(50)  NOT NULL,
  especialidad  VARCHAR(100),
  FOREIGN KEY (idUsuario) REFERENCES usuarios(idUsuario)
);

-- Pacientes con su diagnóstico
CREATE TABLE pacientes (
  idPaciente       VARCHAR(36)  PRIMARY KEY,
  idUsuario        VARCHAR(36)  NOT NULL,
  diagnostico      VARCHAR(200) NOT NULL,
  fechaInicio      TIMESTAMP    DEFAULT NOW(),
  idFisioterapeuta VARCHAR(36),
  activo           BOOLEAN      DEFAULT TRUE,
  FOREIGN KEY (idUsuario)        REFERENCES usuarios(idUsuario),
  FOREIGN KEY (idFisioterapeuta) REFERENCES fisioterapeutas(idFisio)
);

-- Sesiones diarias del paciente
CREATE TABLE sesiones_diarias (
  idSesion       VARCHAR(36)  PRIMARY KEY,
  idPaciente     VARCHAR(36)  NOT NULL,
  fecha          TIMESTAMP    DEFAULT NOW(),
  nivelDolor     INT          NOT NULL CHECK (nivelDolor BETWEEN 1 AND 10),
  sensaciones    JSON,
  actividadFisica VARCHAR(150),
  tratamientoHoy ENUM('PUNCION','MEP','ELECTRO','DESCARGA','NINGUNA') DEFAULT 'NINGUNA',
  FOREIGN KEY (idPaciente) REFERENCES pacientes(idPaciente)
);

-- Recomendaciones generadas por el motor
CREATE TABLE recomendaciones (
  idRec        VARCHAR(36)  PRIMARY KEY,
  idSesion     VARCHAR(36)  NOT NULL,
  tipoEjercicio VARCHAR(100),
  intensidad   ENUM('BAJA','MODERADA','ALTA'),
  duracionMin  INT,
  diasReposo   INT          DEFAULT 0,
  descripcion  TEXT,
  FOREIGN KEY (idSesion) REFERENCES sesiones_diarias(idSesion)
);

-- Recordatorios programados
CREATE TABLE recordatorios (
  idRecordatorio VARCHAR(36)  PRIMARY KEY,
  idPaciente     VARCHAR(36)  NOT NULL,
  tipo           ENUM('CITA','EJERCICIO','DESCANSO') NOT NULL,
  fechaHora      DATETIME     NOT NULL,
  mensaje        VARCHAR(200),
  enviado        BOOLEAN      DEFAULT FALSE,
  FOREIGN KEY (idPaciente) REFERENCES pacientes(idPaciente)
);

-- Reportes de progreso
CREATE TABLE reportes (
  idReporte          VARCHAR(36) PRIMARY KEY,
  idPaciente         VARCHAR(36) NOT NULL,
  periodo            VARCHAR(50),
  promedioDolor      FLOAT,
  mejoriaMovilidad   FLOAT,
  fechaGenerado      TIMESTAMP   DEFAULT NOW(),
  FOREIGN KEY (idPaciente) REFERENCES pacientes(idPaciente)
);

-- Planes de terapia configurados por el fisioterapeuta
CREATE TABLE planes_terapia (
  idPlan           VARCHAR(36)  PRIMARY KEY,
  idPaciente       VARCHAR(36)  NOT NULL,
  idFisioterapeuta VARCHAR(36)  NOT NULL,
  descripcion      TEXT,
  fechaInicio      DATE,
  fechaFin         DATE,
  FOREIGN KEY (idPaciente)       REFERENCES pacientes(idPaciente),
  FOREIGN KEY (idFisioterapeuta) REFERENCES fisioterapeutas(idFisio)
);

-- Datos de ejemplo (seed data)
INSERT INTO usuarios VALUES (
  'u001', 'Karol Rivera', 'karol@test.com',
  '$2b$10$placeholder', 'PACIENTE', '6181234567'
);