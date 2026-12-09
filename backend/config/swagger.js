/**
 * Especificación OpenAPI 3.0 para Swagger UI (/api-docs).
 * Documenta los endpoints, esquemas, respuestas HTTP y seguridad Bearer JWT.
 */
const swaggerDocument = {
  openapi: "3.0.3",
  info: {
    title: "StudioSync API - Gestión de Estudios de Producción Musical",
    version: "1.0.0",
    description:
      "API REST full-stack (Caso 5 - UNIMINUTO) para administrar estudios de grabación y sesiones asociadas con validación de traslapes horarios y autenticación Bearer mediante Supabase.",
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Servidor local de desarrollo",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Ingresa el access_token obtenido al iniciar sesión en Supabase.",
      },
    },
    schemas: {
      Estudio: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          nombre: { type: "string", example: "Sala A - Abbey" },
          ubicacion: { type: "string", example: "Piso 2 - Ala Norte, Bogotá" },
          tarifa_hora: { type: "number", example: 120000 },
          estado: {
            type: "string",
            enum: ["Disponible", "En Mantenimiento", "Inactivo"],
            example: "Disponible",
          },
          creado_en: { type: "string", example: "2026-12-08 21:00:00" },
        },
      },
      EstudioInput: {
        type: "object",
        required: ["nombre", "ubicacion", "tarifa_hora"],
        properties: {
          nombre: { type: "string", example: "Sala B - Acústica" },
          ubicacion: { type: "string", example: "Piso 1 - Bogotá" },
          tarifa_hora: { type: "number", example: 110000 },
          estado: {
            type: "string",
            enum: ["Disponible", "En Mantenimiento", "Inactivo"],
            example: "Disponible",
          },
        },
      },
      Sesion: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          estudio_id: { type: "integer", example: 1 },
          estudio_nombre: { type: "string", example: "Sala A - Abbey" },
          estudio_tarifa_hora: { type: "number", example: 120000 },
          artista: { type: "string", example: "Los Rumberos" },
          fecha: { type: "string", format: "date", example: "2026-12-10" },
          hora_inicio: { type: "string", example: "10:00" },
          hora_fin: { type: "string", example: "13:00" },
          estado: {
            type: "string",
            enum: ["Programada", "En Curso", "Completada", "Cancelada"],
            example: "Programada",
          },
        },
      },
      SesionInput: {
        type: "object",
        required: ["estudio_id", "artista", "fecha", "hora_inicio", "hora_fin"],
        properties: {
          estudio_id: { type: "integer", example: 1 },
          artista: { type: "string", example: "Valentina Vega" },
          fecha: { type: "string", format: "date", example: "2026-12-12" },
          hora_inicio: { type: "string", example: "14:00" },
          hora_fin: { type: "string", example: "17:00" },
          estado: {
            type: "string",
            enum: ["Programada", "En Curso", "Completada", "Cancelada"],
            example: "Programada",
          },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          error: { type: "string", example: "Mensaje descriptivo del error" },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/api/estudios": {
      get: {
        tags: ["Estudios de Grabación"],
        summary: "Listar todos los estudios de grabación",
        parameters: [
          { name: "busqueda", in: "query", schema: { type: "string" }, description: "Filtrar por nombre o ubicación" },
          { name: "estado", in: "query", schema: { type: "string" }, description: "Filtrar por estado" },
        ],
        responses: {
          200: { description: "Lista de estudios", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Estudio" } } } } },
          401: { description: "No autorizado (token inválido o ausente)", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
      post: {
        tags: ["Estudios de Grabación"],
        summary: "Crear un nuevo estudio de grabación",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/EstudioInput" } } },
        },
        responses: {
          201: { description: "Estudio creado", content: { "application/json": { schema: { $ref: "#/components/schemas/Estudio" } } } },
          400: { description: "Datos inválidos" },
          401: { description: "No autorizado" },
          409: { description: "Nombre de estudio duplicado" },
        },
      },
    },
    "/api/estudios/{id}": {
      get: {
        tags: ["Estudios de Grabación"],
        summary: "Obtener un estudio por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Detalle del estudio", content: { "application/json": { schema: { $ref: "#/components/schemas/Estudio" } } } },
          404: { description: "Estudio no encontrado" },
        },
      },
      put: {
        tags: ["Estudios de Grabación"],
        summary: "Actualizar un estudio existente",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/EstudioInput" } } },
        },
        responses: {
          200: { description: "Estudio actualizado" },
          400: { description: "Datos inválidos" },
          404: { description: "Estudio no encontrado" },
        },
      },
      delete: {
        tags: ["Estudios de Grabación"],
        summary: "Eliminar un estudio de grabación",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Estudio eliminado" },
          404: { description: "Estudio no encontrado" },
          409: { description: "El estudio tiene sesiones asociadas" },
        },
      },
    },
    "/api/sesiones": {
      get: {
        tags: ["Sesiones de Grabación"],
        summary: "Listar todas las sesiones de grabación",
        parameters: [
          { name: "estudio_id", in: "query", schema: { type: "integer" } },
          { name: "fecha", in: "query", schema: { type: "string" } },
          { name: "estado", in: "query", schema: { type: "string" } },
        ],
        responses: {
          200: { description: "Lista de sesiones", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Sesion" } } } } },
          401: { description: "No autorizado" },
        },
      },
      post: {
        tags: ["Sesiones de Grabación"],
        summary: "Agendar una nueva sesión (valida hora_fin > hora_inicio y no superposición)",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/SesionInput" } } },
        },
        responses: {
          201: { description: "Sesión creada", content: { "application/json": { schema: { $ref: "#/components/schemas/Sesion" } } } },
          400: { description: "Error de validación (ej. hora_fin <= hora_inicio)" },
          401: { description: "No autorizado" },
          409: { description: "Conflicto de horario: sesión activa superpuesta en el mismo estudio" },
        },
      },
    },
    "/api/sesiones/{id}": {
      get: {
        tags: ["Sesiones de Grabación"],
        summary: "Obtener una sesión por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Detalle de la sesión" },
          404: { description: "Sesión no encontrada" },
        },
      },
      put: {
        tags: ["Sesiones de Grabación"],
        summary: "Actualizar una sesión existente",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/SesionInput" } } },
        },
        responses: {
          200: { description: "Sesión actualizada" },
          400: { description: "Datos inválidos" },
          409: { description: "Conflicto de horario" },
        },
      },
      delete: {
        tags: ["Sesiones de Grabación"],
        summary: "Eliminar una sesión",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Sesión eliminada" },
          404: { description: "Sesión no encontrada" },
        },
      },
    },
  },
};

module.exports = { swaggerDocument };