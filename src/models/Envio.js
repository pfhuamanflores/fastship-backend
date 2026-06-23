const mongoose = require('mongoose');

// Definimos los posibles estados de un envío para no tener valores arbitrarios
const ESTADOS_VALIDOS = ['pendiente', 'en_transito', 'entregado', 'cancelado'];

const envioSchema = new mongoose.Schema(
  {
    // ID del pedido generado por el sistema, debe ser único
    pedidoId: {
      type: String,
      required: [true, 'El ID del pedido es obligatorio'],
      unique: true,
      trim: true,
    },

    // Datos del remitente
    remitente: {
      nombre: {
        type: String,
        required: [true, 'El nombre del remitente es obligatorio'],
        trim: true,
        minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
      },
      telefono: {
        type: String,
        required: [true, 'El teléfono del remitente es obligatorio'],
        trim: true,
      },
      direccion: {
        type: String,
        required: [true, 'La dirección del remitente es obligatoria'],
        trim: true,
      },
    },

    // Datos del destinatario
    destinatario: {
      nombre: {
        type: String,
        required: [true, 'El nombre del destinatario es obligatorio'],
        trim: true,
        minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
      },
      telefono: {
        type: String,
        required: [true, 'El teléfono del destinatario es obligatorio'],
        trim: true,
      },
      direccion: {
        type: String,
        required: [true, 'La dirección de entrega es obligatoria'],
        trim: true,
      },
    },

    // Descripción breve del contenido del paquete
    descripcionPaquete: {
      type: String,
      required: [true, 'La descripción del paquete es obligatoria'],
      trim: true,
    },

    // Peso en kilogramos
    peso: {
      type: Number,
      required: [true, 'El peso del paquete es obligatorio'],
      min: [0.1, 'El peso mínimo es 0.1 kg'],
    },

    // Estado actual del envío
    estado: {
      type: String,
      enum: {
        values: ESTADOS_VALIDOS,
        message: `El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`,
      },
      default: 'pendiente',
    },

    // Fecha estimada de entrega (opcional al registrar)
    fechaEstimadaEntrega: {
      type: Date,
    },
  },
  {
    // Agrega automáticamente createdAt y updatedAt
    timestamps: true,
    // Elimina el __v que agrega Mongoose por defecto (no aporta valor para la API)
    versionKey: false,
  }
);

// Índice para acelerar búsquedas por estado (consultas frecuentes)
envioSchema.index({ estado: 1 });

// Índice de texto en destinatario.nombre para búsquedas por nombre
envioSchema.index({ 'destinatario.nombre': 'text' });

const Envio = mongoose.model('Envio', envioSchema);

module.exports = Envio;
