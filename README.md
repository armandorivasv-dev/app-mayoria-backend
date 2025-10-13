# InfoChat - Backend

API RESTful desarrollada con Node.js, Express y PostgreSQL que proporciona los servicios necesarios para la aplicación de chat en tiempo real InfoChat. Incluye autenticación, gestión de sesiones, mensajería y búsqueda híbrida.

## 🚀 Características Principales

### 🔐 Autenticación y Seguridad

- Autenticación basada en JWT (JSON Web Tokens)
- Middleware de autorización para rutas protegidas
- Encriptación de contraseñas con bcryptjs
- Protección de cabeceras HTTP con Helmet
- Configuración CORS segura

### 💬 Gestión de Chat

- API RESTful para mensajería en tiempo real
- Gestión de sesiones de chat
- Historial de mensajes
- Búsqueda híbrida (texto y embeddings)

### 🛠️ Estructura del Proyecto

- Arquitectura MVC (Modelo-Vista-Controlador)
- Rutas modulares
- Middleware para manejo de errores
- Servicios para lógica de negocio
- Modelos de datos para PostgreSQL

### 📊 Base de Datos

- PostgreSQL como base de datos principal
- Modelos para usuarios, sesiones y mensajes
- Consultas SQL optimizadas
- Sistema de migraciones

## 🛠️ Tecnologías Utilizadas

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Base de datos**: PostgreSQL
- **Autenticación**: JWT, bcryptjs
- **Seguridad**: Helmet, CORS
- **Procesamiento de lenguaje natural**: @xenova/transformers
- **Manejo de dependencias**: npm/yarn

## 🚀 Empezando

### Requisitos Previos

- Node.js 18 o superior
- PostgreSQL 12 o superior
- npm o yarn

### Instalación

1. Clona el repositorio:

   ```bash
   git clone [URL_DEL_REPOSITORIO]
   cd app-infochat-fullstack/backend
   ```

2. Instala las dependencias:

   ```bash
   npm install
   # o
   yarn install
   ```

3. Configura las variables de entorno:
   Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

   ```env
   PORT=3001
   NODE_ENV=development
   JWT_SECRET=tu_clave_secreta_jwt
   DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/infochat
   FRONTEND_URL=http://localhost:3000
   ```

4. Inicia la base de datos:

   ```bash
   # Crea la base de datos si no existe
   createdb infochat

   # Ejecuta las migraciones
   # (Asegúrate de tener configurado el archivo .env con la URL de conexión a la BD)
   node scripts/runMigrations.js
   ```

5. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   # o
   yarn dev
   ```

6. El servidor estará disponible en:
   ```
   http://localhost:3001
   ```

## 📚 Estructura del Proyecto

```
backend/
├── config/               # Configuraciones de la aplicación
│   ├── app.config.js    # Configuración general
│   └── database.js      # Configuración de la base de datos
├── controllers/         # Controladores para las rutas
│   ├── auth.controller.js
│   ├── chat.controller.js
│   ├── message.controller.js
│   └── session.controller.js
├── middleware/          # Middleware de Express
│   ├── auth.middleware.js
│   └── error.middleware.js
├── models/              # Modelos de la base de datos
│   ├── message.model.js
│   ├── session.model.js
│   └── user.model.js
├── routes/              # Definición de rutas
│   ├── auth.routes.js
│   ├── chat.routes.js
│   ├── index.js
│   ├── message.routes.js
│   └── session.routes.js
├── services/            # Lógica de negocio
│   ├── auth.service.js
│   ├── chat.service.js
│   ├── hybridSearcher.service.js
│   ├── message.service.js
│   └── session.service.js
├── utils/               # Utilidades
│   └── textUtils.js
├── app.js               # Configuración de Express
└── server.js            # Punto de entrada de la aplicación
```

## 📡 API Endpoints

### Autenticación

- `POST /api/auth/register` - Registrar un nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/me` - Obtener información del usuario actual

### Sesiones

- `GET /api/sessions` - Obtener todas las sesiones del usuario
- `POST /api/sessions` - Crear una nueva sesión
- `GET /api/sessions/:id` - Obtener una sesión específica
- `PUT /api/sessions/:id` - Actualizar una sesión
- `DELETE /api/sessions/:id` - Eliminar una sesión

### Mensajes

- `GET /api/messages` - Obtener mensajes de una sesión
- `POST /api/messages` - Enviar un mensaje
- `GET /api/messages/search` - Buscar mensajes

### Chat

- `POST /api/chat` - Enviar un mensaje al chat
- `GET /api/chat/history` - Obtener historial de chat

## 🔍 Búsqueda Híbrida

El backend implementa un sistema de búsqueda híbrida que combina:

- Búsqueda por texto tradicional
- Búsqueda semántica usando embeddings
- Resultados clasificados por relevancia

## 🔒 Seguridad

- Autenticación basada en JWT
- CORS configurado para dominios específicos
- Helmet para protección de cabeceras HTTP
- Validación de entrada en todos los endpoints
- Manejo centralizado de errores

## 📊 Monitoreo y Salud

- Endpoint de salud: `GET /api/health`
- Registro de errores centralizado
- Middleware para manejo de errores

## 🧪 Pruebas

Para ejecutar las pruebas:

```bash
npm test
# o
yarn test
```

## 🚀 Despliegue

### Requisitos para producción

- Node.js 18+
- PostgreSQL 12+
- Variables de entorno configuradas

### Pasos para despliegue

1. Configura las variables de entorno en producción
2. Construye la aplicación: `npm run build`
3. Inicia el servidor: `npm start`

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor, lee las pautas de contribución antes de enviar un pull request.

## 📧 Contacto

Para consultas o soporte, por favor contacta al equipo de desarrollo.
