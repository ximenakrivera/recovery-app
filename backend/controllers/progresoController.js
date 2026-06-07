const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// REGISTRAR PROGRESO DEL DÍA
const registrarProgreso = async (req, res) => {
  const { peso, notas } = req.body;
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

    // Obtener sesiones del período para calcular promedio
    const dias = req.body.dias || 7;
    const [sesiones] = await db.query(
      `SELECT nivelDolor FROM sesiones_diarias
       WHERE idPaciente = ?
       AND fecha >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
      [idPaciente, dias]
    );

    const promedioDolor = sesiones.length > 0
      ? (sesiones.reduce((sum, s) => sum + s.nivelDolor, 0) / sesiones.length).toFixed(1)
      : null;

    const idReporte = uuidv4();

    await db.query(
      `INSERT INTO reportes 
       (idReporte, idPaciente, periodo, promedioDolor)
       VALUES (?, ?, ?, ?)`,
      [idReporte, idPaciente, `${dias} días`, promedioDolor]
    );

    res.status(201).json({
      mensaje:       'Progreso registrado correctamente',
      idReporte,
      promedioDolor,
      totalSesiones: sesiones.length
    });

  } catch (error) {
    console.error('Error al registrar progreso:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// OBTENER HISTORIAL DE PROGRESO
const getProgreso = async (req, res) => {
  const idUsuario = req.usuario.idUsuario;
  const dias      = parseInt(req.query.dias) || 7;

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
      `SELECT DATE(fecha) as dia, nivelDolor, tratamientoHoy
       FROM sesiones_diarias
       WHERE idPaciente = ?
       AND fecha >= DATE_SUB(NOW(), INTERVAL ? DAY)
       ORDER BY fecha ASC`,
      [idPaciente, dias]
    );

    const promedioDolor = sesiones.length > 0
      ? (sesiones.reduce((sum, s) => sum + s.nivelDolor, 0) / sesiones.length).toFixed(1)
      : null;

    res.status(200).json({
      sesiones,
      promedioDolor,
      totalSesiones: sesiones.length,
      periodo:       `${dias} días`
    });

  } catch (error) {
    console.error('Error al obtener progreso:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { registrarProgreso, getProgreso };