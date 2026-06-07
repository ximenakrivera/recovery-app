const db = require('../db');
const { v4: uuidv4 } = require('uuid');

const RESTRICCIONES = {
  PUNCION:  { diasReposo: 2, intensidadMax: 'BAJA' },
  MEP:      { diasReposo: 1, intensidadMax: 'BAJA' },
  ELECTRO:  { diasReposo: 0, intensidadMax: 'MODERADA' },
  DESCARGA: { diasReposo: 1, intensidadMax: 'BAJA' },
  NINGUNA:  { diasReposo: 0, intensidadMax: 'ALTA' },
};

const EJERCICIOS = {
  BAJA:     { tipo: 'Estiramiento suave',         duracion: 10 },
  MODERADA: { tipo: 'Fortalecimiento isométrico', duracion: 20 },
  ALTA:     { tipo: 'Fortalecimiento funcional',  duracion: 35 },
};

function calcularRecomendacion(tratamiento, nivelDolor) {
  const restriccion = RESTRICCIONES[tratamiento] || RESTRICCIONES.NINGUNA;
  let intensidad = restriccion.intensidadMax;
  if (nivelDolor >= 8) intensidad = 'BAJA';
  else if (nivelDolor >= 5 && intensidad === 'ALTA') intensidad = 'MODERADA';
  const ejercicio = EJERCICIOS[intensidad];
  return {
    tipoEjercicio: ejercicio.tipo,
    intensidad,
    duracionMin:   ejercicio.duracion,
    diasReposo:    restriccion.diasReposo,
    descripcion:   `Hoy realiza: ${ejercicio.tipo} durante ${ejercicio.duracion} minutos.`
  };
}

// Calcular racha de días consecutivos
async function calcularRacha(idPaciente) {
  const [sesiones] = await db.query(
    `SELECT DATE(fecha) as dia 
     FROM sesiones_diarias 
     WHERE idPaciente = ? 
     ORDER BY fecha DESC`,
    [idPaciente]
  );

  if (sesiones.length === 0) return 0;

  let racha = 0;
  let fechaEsperada = new Date();
  fechaEsperada.setHours(0, 0, 0, 0);

  for (const sesion of sesiones) {
    const diaSesion = new Date(sesion.dia);
    diaSesion.setHours(0, 0, 0, 0);

    const diffDias = Math.round(
      (fechaEsperada - diaSesion) / (1000 * 60 * 60 * 24)
    );

    if (diffDias === 0 || diffDias === 1) {
      racha++;
      fechaEsperada = diaSesion;
    } else {
      break;
    }
  }

  return racha;
}

// REGISTRAR SESIÓN DIARIA
const registrarSesion = async (req, res) => {
  const { nivelDolor, sensaciones, actividadFisica, tratamientoHoy, notas } = req.body;
  const idUsuario = req.usuario.idUsuario;

  try {
    const [pacientes] = await db.query(
      'SELECT idPaciente FROM pacientes WHERE idUsuario = ?',
      [idUsuario]
    );

    if (pacientes.length === 0) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    const idPaciente = pacientes[0].idPaciente;
    const idSesion   = uuidv4();

    await db.query(
      `INSERT INTO sesiones_diarias 
       (idSesion, idPaciente, nivelDolor, sensaciones, actividadFisica, tratamientoHoy, notas)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [idSesion, idPaciente, nivelDolor,
       JSON.stringify(sensaciones || []),
       actividadFisica || null,
       tratamientoHoy || 'NINGUNA',
       notas || null]
    );

    const recom = calcularRecomendacion(tratamientoHoy || 'NINGUNA', nivelDolor);
    const idRec = uuidv4();

    await db.query(
      `INSERT INTO recomendaciones 
       (idRec, idSesion, tipoEjercicio, intensidad, duracionMin, diasReposo, descripcion)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [idRec, idSesion, recom.tipoEjercicio, recom.intensidad,
       recom.duracionMin, recom.diasReposo, recom.descripcion]
    );

    const racha = await calcularRacha(idPaciente);

    res.status(201).json({
      mensaje: 'Sesión registrada correctamente',
      idSesion,
      recomendacion: recom,
      racha
    });

  } catch (error) {
    console.error('Error al registrar sesión:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// OBTENER HISTORIAL DE SESIONES
const getSesiones = async (req, res) => {
  const idUsuario = req.usuario.idUsuario;

  try {
    const [pacientes] = await db.query(
      'SELECT idPaciente FROM pacientes WHERE idUsuario = ?',
      [idUsuario]
    );

    if (pacientes.length === 0) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    const idPaciente = pacientes[0].idPaciente;

    const [sesiones] = await db.query(
      `SELECT s.*, r.tipoEjercicio, r.intensidad, r.duracionMin, r.descripcion
       FROM sesiones_diarias s
       LEFT JOIN recomendaciones r ON s.idSesion = r.idSesion
       WHERE s.idPaciente = ?
       ORDER BY s.fecha DESC
       LIMIT 30`,
      [idPaciente]
    );

    res.status(200).json(sesiones);

  } catch (error) {
    console.error('Error al obtener sesiones:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// SESIÓN DE HOY
const getSesionHoy = async (req, res) => {
  const idUsuario = req.usuario.idUsuario;

  try {
    const [pacientes] = await db.query(
      'SELECT idPaciente FROM pacientes WHERE idUsuario = ?',
      [idUsuario]
    );

    if (pacientes.length === 0) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    const idPaciente = pacientes[0].idPaciente;

    const [sesiones] = await db.query(
      `SELECT s.*, r.tipoEjercicio, r.intensidad, r.duracionMin, r.descripcion
       FROM sesiones_diarias s
       LEFT JOIN recomendaciones r ON s.idSesion = r.idSesion
       WHERE s.idPaciente = ? AND DATE(s.fecha) = CURDATE()`,
      [idPaciente]
    );

    const racha = await calcularRacha(idPaciente);

    if (sesiones.length === 0) {
      return res.status(200).json({ registrada: false, racha });
    }

    res.status(200).json({ registrada: true, sesion: sesiones[0], racha });

  } catch (error) {
    console.error('Error al obtener sesión de hoy:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { registrarSesion, getSesiones, getSesionHoy };