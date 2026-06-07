const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// CREAR RECORDATORIO
const crearRecordatorio = async (req, res) => {
  const { tipo, fechaHora, mensaje } = req.body;
  const idUsuario = req.usuario.idUsuario;

  try {
    const [pacientes] = await db.query(
      'SELECT idPaciente FROM pacientes WHERE idUsuario = ?',
      [idUsuario]
    );

    if (pacientes.length === 0) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    const idPaciente     = pacientes[0].idPaciente;
    const idRecordatorio = uuidv4();

    await db.query(
      `INSERT INTO recordatorios 
       (idRecordatorio, idPaciente, tipo, fechaHora, mensaje)
       VALUES (?, ?, ?, ?, ?)`,
      [idRecordatorio, idPaciente, tipo, fechaHora, mensaje || null]
    );

    res.status(201).json({
      mensaje: 'Recordatorio creado correctamente',
      idRecordatorio
    });

  } catch (error) {
    console.error('Error al crear recordatorio:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// OBTENER RECORDATORIOS
const getRecordatorios = async (req, res) => {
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

    const [recordatorios] = await db.query(
      `SELECT * FROM recordatorios 
       WHERE idPaciente = ? 
       ORDER BY fechaHora ASC`,
      [idPaciente]
    );

    res.status(200).json(recordatorios);

  } catch (error) {
    console.error('Error al obtener recordatorios:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// MARCAR COMO ENVIADO
const marcarEnviado = async (req, res) => {
  const { id } = req.params;

  try {
    await db.query(
      'UPDATE recordatorios SET enviado = TRUE WHERE idRecordatorio = ?',
      [id]
    );

    res.status(200).json({ mensaje: 'Recordatorio marcado como enviado' });

  } catch (error) {
    console.error('Error al actualizar recordatorio:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// ELIMINAR RECORDATORIO
const eliminarRecordatorio = async (req, res) => {
  const { id } = req.params;

  try {
    await db.query(
      'DELETE FROM recordatorios WHERE idRecordatorio = ?',
      [id]
    );

    res.status(200).json({ mensaje: 'Recordatorio eliminado correctamente' });

  } catch (error) {
    console.error('Error al eliminar recordatorio:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { crearRecordatorio, getRecordatorios, marcarEnviado, eliminarRecordatorio };