const express     = require('express');
const cors        = require('cors');
require('dotenv').config();

const authRoutes         = require('./routes/authRoutes');
const sesionRoutes       = require('./routes/sesionRoutes');
const recordatorioRoutes = require('./routes/recordatorioRoutes');
const progresoRoutes     = require('./routes/progresoRoutes');
const ejercicioRoutes    = require('./routes/ejercicioRoutes');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth',          authRoutes);
app.use('/api/sesiones',      sesionRoutes);
app.use('/api/recordatorios', recordatorioRoutes);
app.use('/api/progreso',      progresoRoutes);
app.use('/api/ejercicios',    ejercicioRoutes);

app.get('/', (req, res) => {
  res.json({ mensaje: 'Recovery App API funcionando ✓' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});