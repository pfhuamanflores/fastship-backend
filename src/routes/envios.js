const express = require('express');
const router = express.Router();
const {
  crearEnvio,
  obtenerEnvios,
  obtenerEnviosActivos,
  obtenerEnvioPorId,
  obtenerEnvioPorPedidoId,
  actualizarEstado,
  actualizarEnvio,
  eliminarEnvio,
} = require('../controllers/envioController');

// ─── RUTAS PRINCIPALES ────────────────────────────────────────────────────────

// GET    /api/envios            → lista todos (acepta ?estado=pendiente, etc.)
// POST   /api/envios            → registra un nuevo envío
router.route('/').get(obtenerEnvios).post(crearEnvio);

// GET    /api/envios/activos    → solo pendientes y en_transito
// IMPORTANTE: esta ruta debe ir ANTES de /:id para que Express no la confunda
router.get('/activos', obtenerEnviosActivos);

// GET    /api/envios/pedido/:pedidoId  → busca por el pedidoId del negocio
router.get('/pedido/:pedidoId', obtenerEnvioPorPedidoId);

// GET    /api/envios/:id        → busca por _id de MongoDB
// PUT    /api/envios/:id        → actualiza todos los datos del envío
// DELETE /api/envios/:id        → elimina el envío
router.route('/:id').get(obtenerEnvioPorId).put(actualizarEnvio).delete(eliminarEnvio);

// PATCH  /api/envios/:id/estado → actualiza solo el estado (flujo principal de FastShip)
router.patch('/:id/estado', actualizarEstado);

module.exports = router;
