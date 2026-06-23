require('dotenv').config();
const express = require('express');
const conectarDB = require('./config/db');

// Conexión a la base de datos
conectarDB();

const app = express();

// ─── MIDDLEWARES GLOBALES ─────────────────────────────────────────────────────

// Parsea el body de las peticiones como JSON
app.use(express.json());

// Parsea datos de formularios URL-encoded (por si se necesita)
app.use(express.urlencoded({ extended: false }));

// ─── RUTAS ────────────────────────────────────────────────────────────────────

app.use('/api/envios', require('./routes/envios'));

// Ruta raíz para comprobar que el servidor corre
app.get('/', (req, res) => {
  res.json({
    mensaje: 'FastShip API corriendo',
    version: '1.0.0',
    endpoints: {
      envios: '/api/envios',
    },
  });
});

// ─── MANEJO DE RUTAS NO EXISTENTES ───────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' });
});

// ─── INICIAR SERVIDOR ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
