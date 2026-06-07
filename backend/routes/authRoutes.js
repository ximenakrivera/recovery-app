const express     = require('express');
const router      = express.Router();
const { registro, login, perfil, getPaciente, actualizarPerfil } = require('../controllers/authController');
const verifyToken = require('../middlewares/verifyToken');

router.post('/registro',          registro);
router.post('/login',             login);
router.get('/perfil',             verifyToken, perfil);
router.get('/paciente',           verifyToken, getPaciente);
router.put('/perfil',             verifyToken, actualizarPerfil);

module.exports = router;