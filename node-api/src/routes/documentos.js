const express = require('express');
const router = express.Router();
const controlador = require('../controllers/documentosController');

router.get('/documentos', controlador.listar);
router.get('/documentos/:id', controlador.obtener);
router.post('/documentos/revisar', controlador.revisar);
router.put('/documentos/:id/resultado', controlador.actualizarResultado);

module.exports = router;
