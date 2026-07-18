require('dotenv').config();
const express = require('express');
const cors = require('cors');
const documentosRoutes = require('./routes/documentos');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.use('/api', documentosRoutes);

app.use((req, res) => {
  res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' });
});

app.use((error, req, res, next) => {
  res.status(500).json({ ok: false, mensaje: 'Error interno del servidor', error: error.message });
});

const PUERTO = process.env.PORT || 4000;
app.listen(PUERTO, () => {
  console.log(`API de documentos escuchando en el puerto ${PUERTO}`);
});
