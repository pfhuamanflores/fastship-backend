const Envio = require('../models/Envio');

// ─── REGISTRAR NUEVO ENVÍO ────────────────────────────────────────────────────
// POST /api/envios
const crearEnvio = async (req, res) => {
  try {
    const nuevoEnvio = new Envio(req.body);
    const envioGuardado = await nuevoEnvio.save();

    return res.status(201).json({
      ok: true,
      mensaje: 'Envío registrado correctamente',
      data: envioGuardado,
    });
  } catch (error) {
    // Error de duplicado (pedidoId ya existe)
    if (error.code === 11000) {
      return res.status(409).json({
        ok: false,
        mensaje: 'Ya existe un envío con ese ID de pedido',
      });
    }

    // Errores de validación del esquema Mongoose
    if (error.name === 'ValidationError') {
      const mensajes = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        ok: false,
        mensaje: 'Datos inválidos',
        errores: mensajes,
      });
    }

    console.error('Error en crearEnvio:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
  }
};

// ─── OBTENER TODOS LOS ENVÍOS ─────────────────────────────────────────────────
// GET /api/envios
// Soporta filtro por estado: GET /api/envios?estado=pendiente
const obtenerEnvios = async (req, res) => {
  try {
    const filtro = {};

    // Si mandan el query param "estado", lo usamos como filtro
    if (req.query.estado) {
      filtro.estado = req.query.estado;
    }

    const envios = await Envio.find(filtro).sort({ createdAt: -1 });

    return res.status(200).json({
      ok: true,
      total: envios.length,
      data: envios,
    });
  } catch (error) {
    console.error('Error en obtenerEnvios:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
  }
};

// ─── OBTENER ENVÍOS ACTIVOS ───────────────────────────────────────────────────
// GET /api/envios/activos
// Retorna solo los envíos pendientes o en tránsito
const obtenerEnviosActivos = async (req, res) => {
  try {
    const envios = await Envio.find({
      estado: { $in: ['pendiente', 'en_transito'] },
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      ok: true,
      total: envios.length,
      data: envios,
    });
  } catch (error) {
    console.error('Error en obtenerEnviosActivos:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
  }
};

// ─── BUSCAR ENVÍO POR ID ──────────────────────────────────────────────────────
// GET /api/envios/:id
const obtenerEnvioPorId = async (req, res) => {
  try {
    const envio = await Envio.findById(req.params.id);

    if (!envio) {
      return res.status(404).json({ ok: false, mensaje: 'Envío no encontrado' });
    }

    return res.status(200).json({ ok: true, data: envio });
  } catch (error) {
    // Si el id no tiene el formato válido de MongoDB
    if (error.name === 'CastError') {
      return res.status(400).json({ ok: false, mensaje: 'ID de envío inválido' });
    }
    console.error('Error en obtenerEnvioPorId:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
  }
};

// ─── BUSCAR POR pedidoId ──────────────────────────────────────────────────────
// GET /api/envios/pedido/:pedidoId
const obtenerEnvioPorPedidoId = async (req, res) => {
  try {
    const envio = await Envio.findOne({ pedidoId: req.params.pedidoId });

    if (!envio) {
      return res.status(404).json({ ok: false, mensaje: 'Envío no encontrado con ese ID de pedido' });
    }

    return res.status(200).json({ ok: true, data: envio });
  } catch (error) {
    console.error('Error en obtenerEnvioPorPedidoId:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
  }
};

// ─── ACTUALIZAR ESTADO DEL ENVÍO ─────────────────────────────────────────────
// PATCH /api/envios/:id/estado
// Solo permite cambiar el campo "estado", nada más
const actualizarEstado = async (req, res) => {
  try {
    const { estado } = req.body;

    if (!estado) {
      return res.status(400).json({ ok: false, mensaje: 'El campo estado es requerido' });
    }

    const envio = await Envio.findByIdAndUpdate(
      req.params.id,
      { estado },
      {
        new: true,        // Devuelve el documento actualizado
        runValidators: true, // Ejecuta las validaciones del esquema al actualizar
      }
    );

    if (!envio) {
      return res.status(404).json({ ok: false, mensaje: 'Envío no encontrado' });
    }

    return res.status(200).json({
      ok: true,
      mensaje: 'Estado actualizado correctamente',
      data: envio,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ ok: false, mensaje: 'ID de envío inválido' });
    }
    if (error.name === 'ValidationError') {
      const mensajes = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ ok: false, mensaje: 'Estado inválido', errores: mensajes });
    }
    console.error('Error en actualizarEstado:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
  }
};

// ─── ACTUALIZAR DATOS COMPLETOS DEL ENVÍO ────────────────────────────────────
// PUT /api/envios/:id
const actualizarEnvio = async (req, res) => {
  try {
    const envio = await Envio.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!envio) {
      return res.status(404).json({ ok: false, mensaje: 'Envío no encontrado' });
    }

    return res.status(200).json({
      ok: true,
      mensaje: 'Envío actualizado correctamente',
      data: envio,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ ok: false, mensaje: 'ID de envío inválido' });
    }
    if (error.name === 'ValidationError') {
      const mensajes = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ ok: false, mensaje: 'Datos inválidos', errores: mensajes });
    }
    console.error('Error en actualizarEnvio:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
  }
};

// ─── ELIMINAR ENVÍO ───────────────────────────────────────────────────────────
// DELETE /api/envios/:id
const eliminarEnvio = async (req, res) => {
  try {
    const envio = await Envio.findByIdAndDelete(req.params.id);

    if (!envio) {
      return res.status(404).json({ ok: false, mensaje: 'Envío no encontrado' });
    }

    return res.status(200).json({
      ok: true,
      mensaje: 'Envío eliminado correctamente',
      data: envio,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ ok: false, mensaje: 'ID de envío inválido' });
    }
    console.error('Error en eliminarEnvio:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
  }
};

module.exports = {
  crearEnvio,
  obtenerEnvios,
  obtenerEnviosActivos,
  obtenerEnvioPorId,
  obtenerEnvioPorPedidoId,
  actualizarEstado,
  actualizarEnvio,
  eliminarEnvio,
};
