# FastShip Backend API

Backend REST desarrollado con **Express** y **MongoDB** (Mongoose) para la gestión de envíos de la startup FastShip. Permite registrar, rastrear y actualizar el estado de paquetes en tiempo real.

---

## Tabla de contenidos

1. [Estructura del proyecto](#estructura-del-proyecto)
2. [Requisitos previos](#requisitos-previos)
3. [Instalación](#instalación)
4. [Configuración](#configuración)
5. [Ejecución](#ejecución)
6. [Endpoints de la API](#endpoints-de-la-api)
7. [Ejemplos con Postman](#ejemplos-con-postman)
8. [Modelo de datos](#modelo-de-datos)
9. [Argumentación técnica](#argumentación-técnica)
10. [Conclusiones](#conclusiones)

---

## Estructura del proyecto

```
fastship-backend/
├── src/
│   ├── config/
│   │   └── db.js               # Configuración y conexión a MongoDB
│   ├── controllers/
│   │   └── envioController.js  # Lógica de negocio (CRUD completo)
│   ├── models/
│   │   └── Envio.js            # Esquema Mongoose del envío
│   ├── routes/
│   │   └── envios.js           # Definición de rutas Express
│   └── server.js               # Punto de entrada, middlewares y arranque
├── .env.example                # Variables de entorno (plantilla)
├── package.json
└── README.md
```

---

## Requisitos previos

- Node.js v18 o superior
- MongoDB instalado localmente **o** una cuenta en [MongoDB Atlas](https://www.mongodb.com/atlas)
- npm (viene con Node.js)
- Postman, Insomnia o similar para probar la API

---

## Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/fastship-backend.git
cd fastship-backend

# 2. Instalar dependencias
npm install
```

---

## Configuración

Copia el archivo de ejemplo y edítalo con tus datos:

```bash
cp .env.example .env
```

Edita `.env`:

```env
PORT=3000
# MongoDB local:
MONGODB_URI=mongodb://localhost:27017/fastship

# MongoDB Atlas (reemplaza con tu cadena de conexión):
# MONGODB_URI=mongodb+srv://<usuario>:<password>@cluster0.xxxxx.mongodb.net/fastship
```

> **Nunca subas el archivo `.env` a GitHub.** Está incluido en `.gitignore`.

---

## Ejecución

```bash
# Modo producción
npm start

# Modo desarrollo (reinicio automático con nodemon)
npm run dev
```

Salida esperada:

```
MongoDB conectado: localhost
Servidor corriendo en el puerto 3000
```

---

## Endpoints de la API

Base URL: `http://localhost:3000/api`

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/envios` | Lista todos los envíos (filtro opcional por `?estado=`) |
| `GET` | `/envios/activos` | Lista envíos pendientes y en tránsito |
| `GET` | `/envios/:id` | Busca un envío por su `_id` de MongoDB |
| `GET` | `/envios/pedido/:pedidoId` | Busca por el ID de pedido del negocio |
| `POST` | `/envios` | Registra un nuevo envío |
| `PUT` | `/envios/:id` | Actualiza todos los datos del envío |
| `PATCH` | `/envios/:id/estado` | Actualiza **solo** el estado del envío |
| `DELETE` | `/envios/:id` | Elimina un envío |

---

## Ejemplos con Postman

### 1. Registrar un nuevo envío

**POST** `http://localhost:3000/api/envios`

Headers: `Content-Type: application/json`

Body (raw JSON):
```json
{
  "pedidoId": "FS-2024-001",
  "remitente": {
    "nombre": "Carlos Mamani",
    "telefono": "951234567",
    "direccion": "Av. Parra 120, Arequipa"
  },
  "destinatario": {
    "nombre": "Lucía Torres",
    "telefono": "952345678",
    "direccion": "Calle Lima 45, Miraflores, Lima"
  },
  "descripcionPaquete": "Laptop ASUS 15 pulgadas",
  "peso": 2.5,
  "fechaEstimadaEntrega": "2024-12-20"
}
```

Respuesta exitosa `201 Created`:
```json
{
  "ok": true,
  "mensaje": "Envío registrado correctamente",
  "data": {
    "_id": "6749a2e3c1f4b2a3d9e12345",
    "pedidoId": "FS-2024-001",
    "remitente": { ... },
    "destinatario": { ... },
    "descripcionPaquete": "Laptop ASUS 15 pulgadas",
    "peso": 2.5,
    "estado": "pendiente",
    "fechaEstimadaEntrega": "2024-12-20T00:00:00.000Z",
    "createdAt": "2024-11-29T15:30:00.000Z",
    "updatedAt": "2024-11-29T15:30:00.000Z"
  }
}
```

---

### 2. Listar todos los envíos

**GET** `http://localhost:3000/api/envios`

Filtrar por estado:

**GET** `http://localhost:3000/api/envios?estado=pendiente`

Respuesta `200 OK`:
```json
{
  "ok": true,
  "total": 1,
  "data": [ { ... } ]
}
```

---

### 3. Ver envíos activos

**GET** `http://localhost:3000/api/envios/activos`

Devuelve solo los envíos con estado `pendiente` o `en_transito`.

---

### 4. Buscar por ID de pedido

**GET** `http://localhost:3000/api/envios/pedido/FS-2024-001`

---

### 5. Actualizar el estado

**PATCH** `http://localhost:3000/api/envios/6749a2e3c1f4b2a3d9e12345/estado`

Body:
```json
{
  "estado": "en_transito"
}
```

Estados válidos: `pendiente`, `en_transito`, `entregado`, `cancelado`

Respuesta `200 OK`:
```json
{
  "ok": true,
  "mensaje": "Estado actualizado correctamente",
  "data": { ... }
}
```

---

### 6. Eliminar un envío

**DELETE** `http://localhost:3000/api/envios/6749a2e3c1f4b2a3d9e12345`

---

## Modelo de datos

El esquema `Envio` en Mongoose define la siguiente estructura:

| Campo | Tipo | Requerido | Notas |
|-------|------|-----------|-------|
| `pedidoId` | String | Sí | Único, ID del negocio |
| `remitente.nombre` | String | Sí | Mín. 2 caracteres |
| `remitente.telefono` | String | Sí | |
| `remitente.direccion` | String | Sí | |
| `destinatario.nombre` | String | Sí | Mín. 2 caracteres |
| `destinatario.telefono` | String | Sí | |
| `destinatario.direccion` | String | Sí | |
| `descripcionPaquete` | String | Sí | |
| `peso` | Number | Sí | Mín. 0.1 kg |
| `estado` | String | No | Default: `pendiente` |
| `fechaEstimadaEntrega` | Date | No | |
| `createdAt` | Date | Auto | Generado por Mongoose |
| `updatedAt` | Date | Auto | Generado por Mongoose |

---

## Argumentación técnica

### ¿Por qué documentos embebidos para remitente y destinatario?

MongoDB permite guardar objetos anidados dentro de un mismo documento. En este caso, los datos del remitente y destinatario son información que siempre se consulta junto con el envío. Si usáramos referencias a otras colecciones, cada consulta requeriría una operación adicional (populate). Al embeberlos, obtenemos toda la información del envío en una sola lectura, lo cual es más eficiente para el caso de uso de FastShip.

### ¿Por qué un endpoint PATCH separado para actualizar el estado?

La operación más frecuente en un sistema de envíos es cambiar el estado de un paquete. Separar esta acción del PUT general tiene dos ventajas: primero, hace la intención del cliente más clara en el código; segundo, permite aplicar validaciones específicas (solo acepta los cuatro estados válidos) sin exponer la posibilidad de modificar otros campos sensibles accidentalmente.

### ¿Por qué se usan índices en el esquema?

Se definieron dos índices adicionales: uno en el campo `estado` para acelerar las consultas de envíos activos (que serán las más frecuentes en producción), y uno de texto en `destinatario.nombre` pensando en futuras funcionalidades de búsqueda. Sin índices, MongoDB hace un *collection scan* completo en cada consulta, lo que se vuelve muy lento al crecer el volumen de datos.

### ¿Por qué PATCH en vez de PUT para el estado?

El estándar REST establece que PUT reemplaza el recurso completo, mientras que PATCH aplica una modificación parcial. Usar PATCH para cambiar solo el estado es semánticamente correcto y más seguro, porque evita que el cliente deba enviar todo el objeto para una operación simple.

### Manejo de errores

Cada controlador distingue entre tipos de error:
- **Errores de validación** (`ValidationError`): retorna 400 con los mensajes del esquema Mongoose.
- **Duplicados** (código 11000): retorna 409 Conflict.
- **ID inválido** (`CastError`): retorna 400 indicando formato incorrecto.
- **Recurso no encontrado**: retorna 404.
- **Errores inesperados**: retorna 500 y registra en consola para depuración.

---

## Conclusiones

**1. Desafíos al implementar la API con Express y MongoDB**

El mayor desafío durante el desarrollo fue estructurar correctamente el orden de las rutas en Express. Al tener `/activos` y `/:id` bajo el mismo prefijo `/api/envios`, Express interpretaba "activos" como un parámetro de ID, lo que causaba errores de `CastError`. La solución fue declarar las rutas con paths fijos antes de las que usan parámetros dinámicos. Esto refuerza la importancia de entender el sistema de enrutamiento de Express antes de diseñar la estructura de URLs.

**2. Buenas prácticas para un backend escalable y seguro**

Separar la aplicación en capas (modelo, controlador, rutas, servidor) no solo hace el código más ordenado, sino que facilita el mantenimiento. Si en el futuro FastShip necesita agregar autenticación, basta con añadir un middleware en la ruta sin tocar la lógica de negocio. Además, usar variables de entorno para la cadena de conexión a MongoDB es fundamental para la seguridad: nunca deben quedar credenciales en el código fuente. A medida que la aplicación crezca, también sería importante añadir rate limiting y validación de entrada con librerías como `express-validator` o `joi` para proteger la API de abusos.
