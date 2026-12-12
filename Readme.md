# StudioSync — Gestión de Estudios y Sesiones de Grabación

Aplicación web full-stack para la administración integral de estudios de grabación musical y reservas de sesiones, desarrollada bajo arquitectura cliente-servidor desacoplada con **React + Vite**, **Node.js + Express**, **SQLite (`node:sqlite`)** y autenticación mediante **Supabase Auth**.

---

## Tabla de Contenidos
1. [Descripción del Proyecto (Caso 5)](#descripción-del-proyecto-caso-5)
2. [Arquitectura y Estructura del Repositorio](#arquitectura-y-estructura-del-repositorio)
3. [Modelo de Datos (SQLite)](#modelo-de-datos-sqlite)
4. [Reglas de Negocio Implementadas](#reglas-de-negocio-implementadas)
5. [Prerrequisitos](#prerrequisitos)
6. [Instalación y Configuración](#instalación-y-configuración)
7. [Ejecución del Proyecto](#ejecución-del-proyecto)
8. [Documentación de la API (Swagger / OpenAPI)](#documentación-de-la-api-swagger--openapi)
9. [Escenarios de Prueba y Evidencias](#escenarios-de-prueba-y-evidencias)

---

## Descripción del Proyecto (Caso 5)

**StudioSync** permite a productores y administradores de estudios musicales centralizar el inventario de salas de grabación y controlar la programación de sesiones evitando conflictos de horario o reservas sobre salas no operativas.

### Funcionalidades principales
* **Autenticación y Seguridad:**
  * Registro de nuevos usuarios con metadatos de perfil.
  * Inicio de sesión con persistencia controlada y expiración de sesión tras 1 hora de inactividad.
  * Recuperación y restablecimiento de contraseña vía correo electrónico con Supabase Auth.
  * Protección de rutas privadas en el frontend y verificación de token JWT (`Bearer <token>`) en todos los endpoints de la API.
* **Gestión de Estudios de Grabación (`/estudios`):**
  * Indicadores KPI en tiempo real (*Estudios Totales* y *Estudios Disponibles*).
  * Búsqueda por nombre o ubicación y filtrado por estado (`Disponible`, `Ocupado`, `En Mantenimiento`, `Inactivo`).
  * Operaciones CRUD completas con modales de detalle (*Ver*), creación, edición y eliminación controlada.
* **Gestión de Sesiones de Grabación (`/sesiones`):**
  * Indicadores de *Sesiones del Día* e *Ingresos Estimados* calculados automáticamente según duración y tarifa por hora del estudio.
  * Filtrado por estudio, fecha y estado (`Programada`, `En Curso`, `Completada`, `Cancelada`).
  * Operaciones CRUD completas con validación de traslape horario y estado del estudio.

---

## Arquitectura y Estructura del Repositorio

El proyecto sigue una arquitectura desacoplada en dos aplicaciones independientes:

```text
StudioSync/
├── backend/                     # API REST en Node.js + Express
│   ├── config/
│   │   ├── database.js          # Conexión SQLite nativa (node:sqlite) y llaves foráneas
│   │   ├── inicializar.js       # Creación automática de tablas y datos semilla
│   │   ├── supabase.js          # Cliente oficial de Supabase para validación de tokens
│   │   └── swagger.js           # Especificación OpenAPI 3.0
│   ├── controllers/
│   │   ├── estudiosController.js
│   │   └── sesionesController.js
│   ├── middlewares/
│   │   └── authMiddleware.js    # Verificación de Authorization: Bearer <token>
│   ├── models/
│   │   ├── estudios.js          # Consultas SQL preparadas para Estudios
│   │   └── sesiones.js          # Consultas SQL preparadas y cruce horario para Sesiones
│   ├── routes/
│   │   ├── estudiosRoutes.js
│   │   └── sesionesRoutes.js
│   ├── .env.example             # Plantilla de variables de entorno del servidor
│   ├── package.json
│   └── server.js                # Punto de entrada del servidor Express
│
├── frontend/                    # SPA en React + Vite + Bootstrap 5
│   ├── public/                  # Recursos estáticos (logo e íconos PNG)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Sidebar responsivo (escritorio y móvil)
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Estado global de sesión y expiración de 1 hora
│   │   ├── layouts/
│   │   │   └── MainLayout.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── ForgotPasswordPage.jsx
│   │   │   ├── ResetPasswordPage.jsx
│   │   │   ├── EstudiosPage.jsx
│   │   │   └── SesionesPage.jsx
│   │   ├── services/
│   │   │   ├── api.js           # Cliente Fetch con inyección automática de Bearer token
│   │   │   └── authService.js   # Operaciones de autenticación con Supabase
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css           # Variables globales de paleta y tipografía
│   ├── .env.example             # Plantilla de variables de entorno del cliente
│   └── package.json
│
└── README.md
```

---

## Modelo de Datos (SQLite)

La base de datos relacional se almacena en `backend/studiosync.db` con integridad referencial activa (`PRAGMA foreign_keys = ON`).

### Tabla `estudios`
| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador único del estudio |
| `nombre` | `TEXT` | `NOT NULL` | Nombre de la sala o estudio |
| `ubicacion` | `TEXT` | `NOT NULL` | Dirección física o piso/zona |
| `tarifa_hora` | `REAL` | `NOT NULL CHECK (tarifa_hora > 0)` | Costo por hora de grabación |
| `estado` | `TEXT` | `NOT NULL DEFAULT 'Disponible'` | `Disponible`, `Ocupado`, `En Mantenimiento`, `Inactivo` |
| `creado_en` | `TEXT` | `DEFAULT CURRENT_TIMESTAMP` | Fecha y hora de registro |

### Tabla `sesiones`
| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador único de la sesión |
| `estudio_id` | `INTEGER` | `NOT NULL REFERENCES estudios(id) ON DELETE RESTRICT` | Estudio asociado |
| `artista` | `TEXT` | `NOT NULL` | Nombre del artista o banda |
| `fecha` | `TEXT` | `NOT NULL` | Fecha de la reserva (`YYYY-MM-DD`) |
| `hora_inicio` | `TEXT` | `NOT NULL` | Hora de inicio (`HH:MM`) |
| `hora_fin` | `TEXT` | `NOT NULL` | Hora de finalización (`HH:MM`) |
| `estado` | `TEXT` | `NOT NULL DEFAULT 'Programada'` | `Programada`, `En Curso`, `Completada`, `Cancelada` |
| `creado_en` | `TEXT` | `DEFAULT CURRENT_TIMESTAMP` | Fecha y hora de registro |

---

## Reglas de Negocio Implementadas

1. **Integridad Referencial al Eliminar Estudios (`409 Conflict`):**
   * No se permite eliminar un estudio que tenga sesiones registradas vinculadas (`ON DELETE RESTRICT` + validación explícita en el controlador).
2. **Disponibilidad del Estudio al Agendar (`400 Bad Request`):**
   * Solo se permite crear o reprogramar sesiones en estudios cuyo estado sea **`Disponible`**. Si el estudio está `Ocupado`, `En Mantenimiento` o `Inactivo`, la API rechaza la solicitud.
3. **Coherencia de Franja Horaria (`400 Bad Request`):**
   * En toda sesión, `hora_fin` debe ser estrictamente posterior a `hora_inicio`.
4. **Prevención de Cruce / Traslape de Horarios (`409 Conflict`):**
   * No pueden existir dos sesiones activas (distintas de `Cancelada`) en el mismo `estudio_id` y misma `fecha` cuyos intervalos `[hora_inicio, hora_fin)` se superpongan. Al editar una sesión existente, se excluye su propio `id` de la comprobación.
5. **Control de Acceso y Expiración (`401 Unauthorized`):**
   * Toda petición hacia `/api/estudios` y `/api/sesiones` exige un encabezado `Authorization: Bearer <access_token>` válido emitido por Supabase. En el frontend, la sesión caduca automáticamente tras 60 minutos.

---

## Prerrequisitos

* **Node.js v22.5 o superior** (necesario para el módulo nativo `node:sqlite`). Verifica tu versión con:
  ```bash
  node -v
  ```
* **Git** instalado.
* Proyecto activo en **Supabase** con proveedor de autenticación por Email/Password habilitado.

---

## Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone <URL_DEL_REPOSITORIO>
cd StudioSync
```

### 2. Configurar el Backend
1. Ingresa al directorio `backend` e instala las dependencias:
   ```bash
   cd backend
   npm install
   ```
2. Crea el archivo `.env` a partir de la plantilla `.env.example` (nunca subas `.env` al repositorio):
   ```bash
   cp .env.example .env
   ```
3. Edita `backend/.env` con las credenciales de tu proyecto Supabase:
   ```env
   PORT=3000
   SUPABASE_URL=https://tu-proyecto.supabase.co
   SUPABASE_ANON_KEY=tu_supabase_anon_key
   ```

### 3. Configurar el Frontend
1. Abre otra terminal, ingresa a `frontend` e instala las dependencias:
   ```bash
   cd frontend
   npm install
   ```
2. Crea el archivo `.env` a partir de `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Edita `frontend/.env`:
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu_supabase_anon_key
   VITE_API_URL=http://localhost:3000/api
   ```

---

## Ejecución del Proyecto

1. **Iniciar el Backend** (desde `StudioSync/backend`):
   ```bash
   npm run dev
   ```
   > Al iniciar por primera vez, se crea automáticamente `studiosync.db` con las tablas y los registros iniciales de prueba.
   * API REST disponible en: `http://localhost:3000/api`
   * Documentación interactiva Swagger en: `http://localhost:3000/api-docs`

2. **Iniciar el Frontend** (desde `StudioSync/frontend`):
   ```bash
   npm run dev
   ```
   * Interfaz web disponible en: `http://localhost:5173`

---

## Documentación de la API (Swagger / OpenAPI)

Con el servidor backend en ejecución, accede a **`http://localhost:3000/api-docs`** para consultar y probar todos los endpoints documentados:

* `GET /api/estudios` — Lista todos los estudios.
* `GET /api/estudios/{id}` — Obtiene el detalle de un estudio.
* `POST /api/estudios` — Crea un nuevo estudio.
* `PUT /api/estudios/{id}` — Actualiza un estudio existente.
* `DELETE /api/estudios/{id}` — Elimina un estudio (si no tiene sesiones asociadas).
* `GET /api/sesiones` — Lista todas las sesiones con información del estudio asociado.
* `GET /api/sesiones/{id}` — Obtiene el detalle de una sesión.
* `POST /api/sesiones` — Agenda una nueva sesión validando disponibilidad y cruce horario.
* `PUT /api/sesiones/{id}` — Actualiza o cancela una sesión existente.
* `DELETE /api/sesiones/{id}` — Elimina una sesión.

---

## Escenarios de Prueba y Evidencias

Para verificar el correcto funcionamiento del sistema, se validaron los siguientes casos de prueba sobre la API y la interfaz web:

| Caso de Prueba | Operación / Endpoint | Resultado Esperado | Código HTTP |
| :--- | :--- | :--- | :--- |
| Petición sin token JWT | `GET /api/estudios` sin header `Authorization` | Acceso denegado por middleware de autenticación | `401 Unauthorized` |
| Creación válida de estudio | `POST /api/estudios` con datos válidos y token | Estudio registrado y retornado con su `id` | `201 Created` |
| Eliminación de estudio con sesiones | `DELETE /api/estudios/1` (estudio con reservas) | Bloqueo por integridad referencial | `409 Conflict` |
| Reserva en estudio no disponible | `POST /api/sesiones` en estudio `En Mantenimiento` | Rechazo por regla de disponibilidad | `400 Bad Request` |
| Reserva con traslape horario | `POST /api/sesiones` en mismo estudio, fecha y rango | Rechazo por conflicto de horario | `409 Conflict` |
| Reserva válida de sesión | `POST /api/sesiones` en estudio `Disponible` sin cruce | Sesión registrada y cálculo de costo en UI | `201 Created` |