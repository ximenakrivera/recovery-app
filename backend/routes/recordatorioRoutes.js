const express      = require('express');
const router       = express.Router();
const verifyToken  = require('../middlewares/verifyToken');
const { crearRecordatorio, getRecordatorios, 
        marcarEnviado, eliminarRecordatorio } = require('../controllers/recordatorioController');

router.post('/',        verifyToken, crearRecordatorio);
router.get('/',         verifyToken, getRecordatorios);
router.put('/:id',      verifyToken, marcarEnviado);
router.delete('/:id',   verifyToken, eliminarRecordatorio);

module.exports = router;