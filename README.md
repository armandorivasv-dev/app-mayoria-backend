# Mayor.IA - Backend API

> **Asistente digital empático para adultos mayores con inteligencia artificial avanzada**

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18-blue?logo=express)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12%2B-336791?logo=postgresql)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

## 📋 Tabla de Contenidos

- [Descripción General](#descripción-general)
- [Características Principales](#características-principales)
- [Arquitectura](#arquitectura)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Uso](#uso)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Endpoints](#api-endpoints)
- [Servicios Principales](#servicios-principales)
- [Base de Datos](#base-de-datos)
- [Seguridad](#seguridad)
- [Despliegue](#despliegue)
- [Troubleshooting](#troubleshooting)
- [Contribución](#contribución)
- [Licencia](#licencia)

---

## 📖 Descripción General

**Mayor.IA Backend** es una API RESTful robusta y escalable desarrollada con **Node.js**, **Express** y **PostgreSQL**. Proporciona servicios avanzados de inteligencia artificial para un asistente conversacional especializado en adultos mayores, con capacidades de:

- 🤖 **Procesamiento de lenguaje natural** con LLM (OpenAI/Google Gemini)
- 🏥 **Monitoreo de salud** con detección de patrones y alertas
- 🍽️ **Análisis de dieta** personalizado según condiciones médicas
- ⏰ **Gestión de recordatorios** con notificaciones en tiempo real
- 💬 **Chat persistente** con historial de conversaciones
- 🔊 **Síntesis de voz** (Text-to-Speech) con ElevenLabs
- 🚨 **Detección de emergencias** con clasificación de severidad
- 👤 **Perfiles de usuario** dinámicos y contextuales

---

## ✨ Características Principales

### 🧠 Inteligencia Artificial Avanzada

- **LLM Integration**: Integración con OpenAI GPT y Google Gemini (langChain.js)
- **Embeddings**: Búsqueda semántica con transformers (@xenova/Mini)
- **Intent Classification**: Clasificación automática de intenciones de usuario (@xenova/DistiBert)
- **Entity Extraction**: Extracción de entidades (fechas, horas, nombres) (@xenova/DistiBert)
- **Confirmation Detection**: Detección de confirmaciones/negaciones (chrono)

### 🏥 Monitoreo de Salud

- **Health Monitoring Agent**: Análisis de patrones de síntomas
- **Emergency Detection**: Detección de emergencias con 4 niveles de severidad
- **Decision Making Agent**: Toma de decisiones basada en contexto médico
- **Personalized Recommendations**: Recomendaciones adaptadas al perfil del usuario

### 🍽️ Análisis Nutricional

- **Diet Analysis**: Clasificación de alimentos (FORBIDDEN, CAUTION, RECOMMENDED)
- **Glucose Impact**: Estimación de impacto en glucosa
- **Diabetes Support**: Soporte especializado para diabéticos
- **Food Tracking**: Seguimiento de alimentos consumidos

### ⏰ Gestión de Recordatorios

- **Smart Reminders**: Recordatorios inteligentes basados en patrones
- **WebSocket Notifications**: Notificaciones en tiempo real
- **Scheduled Reminders**: Recordatorios programados con precisión
- **Proactive Agent**: Mensajes proactivos personalizados

### 🔐 Seguridad y Autenticación

- **JWT Authentication**: Autenticación basada en tokens JWT
- **CORS Protection**: Configuración segura de CORS
- **Helmet Security**: Protección de cabeceras HTTP
- **Input Validation**: Validación exhaustiva de entrada
- **Error Handling**: Manejo centralizado de errores

### 📊 Persistencia de Contexto

- **Conversation Memory**: Historial de conversaciones persistente
- **User Profiles**: Perfiles dinámicos que se actualizan automáticamente
- **Session Management**: Gestión robusta de sesiones
- **Context Enrichment**: Enriquecimiento automático de prompts con contexto

---

## 🏗️ Arquitectura

### Patrón MVC Mejorado

```
┌─────────────────────────────────────────────────────────────┐
│                    Express Server                            │
├─────────────────────────────────────────────────────────────┤
│  Routes (Express Router)                                    │
│  ├── /api/chat                                              │
│  ├── /api/sessions                                          │
│  ├── /api/messages                                          │
│  ├── /api/reminders                                         │
│  └── ...                                                     │
├─────────────────────────────────────────────────────────────┤
│  Controllers (Request Handlers)                             │
│  ├── chat.controller.js                                     │
│  ├── session.controller.js                                  │
│  └── ...                                                     │
├─────────────────────────────────────────────────────────────┤
│  Services (Business Logic)                                  │
│  ├── AI Services (LLM, Intent Classifier, etc.)            │
│  ├── Health Services (Monitoring, Emergency Detection)      │
│  ├── User Services (Profile, Context Extraction)            │
│  └── Utility Services (WebSocket, TTS, etc.)               │
├─────────────────────────────────────────────────────────────┤
│  Models (Data Access Layer)                                 │
│  ├── User Model                                             │
│  ├── Session Model                                          │
│  ├── Message Model                                          │
│  └── ...                                                     │
├─────────────────────────────────────────────────────────────┤
│  PostgreSQL Database                                        │
└─────────────────────────────────────────────────────────────┘
```

### Flujo de Procesamiento de Chat

```
User Message
    ↓
[1] Emergency Detection (CRITICAL → Immediate Response)
    ↓
[2] Reminder Processing (Intent Classification)
    ↓
[3] User Profile Extraction (Context Enrichment)
    ↓
[4] LLM Response Generation (with Conversation History)
    ↓
[5] Message Persistence (Save to Database)
    ↓
[6] Decision Making Agent (Health Monitoring, Alerts)
    ↓
[7] Diet Analysis (Food Tracking, Recommendations)
    ↓
[8] Response Enrichment (Consolidated Data)
    ↓
Response to Client
```

---

## 🔧 Requisitos Previos

- **Node.js**: 18.0.0 o superior
- **npm**: 9.0.0 o superior (o yarn 3.0+)
- **PostgreSQL**: 12.0 o superior
- **Git**: Para control de versiones

### Cuentas Externas Requeridas

- **OpenAI API Key**: Para LLM (GPT-4, GPT-3.5)
- **ElevenLabs API Key**: Para síntesis de voz (TTS)
- **Google Gemini API Key**: (Opcional) Para LLM alternativo

---

## 📦 Instalación

### 1. Clonar el Repositorio

```bash
git clone https://github.com/tu-usuario/app-mayoria.git
cd app-mayoria/backend
```

### 2. Instalar Dependencias

```bash
npm install
# o con yarn
yarn install
```

### 3. Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del backend:

```env
# ========== SERVER ==========
PORT=3001
NODE_ENV=development

# ========== DATABASE ==========
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mayoria_db
DB_USER=postgres
DB_PASSWORD=tu_contraseña

# ========== AUTHENTICATION ==========
JWT_SECRET=tu_clave_secreta_super_segura_aqui
JWT_EXPIRATION=7d

# ========== AI SERVICES ==========
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4
OPENAI_TEMPERATURE=0.7
OPENAI_MAX_TOKENS=500

# ========== TEXT-TO-SPEECH ==========
ELEVENLABS_API_KEY=sk_...
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM

# ========== FRONTEND ==========
FRONTEND_URL=http://localhost:3000

# ========== LOGGING ==========
LOG_LEVEL=debug
```

### 4. Crear Base de Datos

```bash
# Conectar a PostgreSQL
psql -U postgres

# Crear base de datos
CREATE DATABASE mayoria_db;

# Salir
\q
```

### 5. Ejecutar Migraciones (Opcional)

```bash
npm run migrate
# o manualmente
psql -U postgres -d mayoria_db -f sql/schema.sql
```

### 6. Iniciar el Servidor

```bash
# Desarrollo (con hot-reload)
npm run dev

# Producción
npm start
```

El servidor estará disponible en: `http://localhost:3001`

---

## ⚙️ Configuración

### Configuración de la Aplicación

Edita `config/app.config.js`:

```javascript
export const APP_CONFIG = {
  PORT: process.env.PORT || 3001,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRATION: process.env.JWT_EXPIRATION || '7d',
};
```

### Configuración de OpenAI

Edita `config/openai.config.js`:

```javascript
export const OPENAI_CONFIG = {
  model: process.env.OPENAI_MODEL || 'gpt-4',
  temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7'),
  maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),
  maxContextMessages: 5,
  systemMessage: 'Eres MAYOR.IA, un asistente amable y empático...',
};
```

### Configuración de Decisiones

Edita `config/decisionMaking.config.js` para ajustar:

- Palabras clave de síntomas
- Niveles de severidad
- Factores de riesgo
- Umbrales de monitoreo

---

## 🚀 Uso

### Iniciar en Desarrollo

```bash
npm run dev
```

Verás en la consola:

```
Backend running on port 3001
Clasificador de intenciones inicializado
Monitoreo de recordatorios iniciado
```

### Probar Endpoints

Usa **Postman**, **Insomnia** o **cURL**:

```bash
# Crear sesión
curl -X POST http://localhost:3001/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"session_id": "test-123"}'

# Enviar mensaje
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "userQuestion": "Tengo 75 años y diabetes",
    "sessionId": "test-123",
    "generateAudio": true
  }'
```

---

## 📁 Estructura del Proyecto

```
backend/
├── config/                          # Configuraciones centralizadas
│   ├── app.config.js               # Config general de la app
│   ├── database.js                 # Config de PostgreSQL
│   ├── openai.config.js            # Config de OpenAI
│   └── decisionMaking.config.js    # Config de decisiones
│
├── controllers/                     # Controladores (Request Handlers)
│   ├── auth.controller.js
│   ├── chat.controller.js          # ⭐ Principal
│   ├── message.controller.js
│   ├── session.controller.js
│   ├── reminder.controller.js
│   ├── dietTracking.controller.js
│   ├── healthMetrics.controller.js
│   └── proactiveAgent.controller.js
│
├── models/                          # Modelos (Data Access Layer)
│   ├── user.model.js
│   ├── session.model.js
│   ├── message.model.js
│   ├── reminder.model.js
│   ├── dietTracking.model.js
│   ├── healthMetrics.model.js
│   └── index.js
│
├── services/                        # Servicios (Business Logic)
│   ├── AI & NLP Services
│   │   ├── llm.service.js          # LLM (OpenAI/Gemini)
│   │   ├── chat.service.js         # Chat processing
│   │   ├── intentClassifier.service.js
│   │   ├── entityExtractor.service.js
│   │   ├── confirmationDetector.service.js
│   │   └── hybridSearcher.service.js
│   │
│   ├── Health & Monitoring Services
│   │   ├── emergencyDetector.service.js
│   │   ├── healthMonitoringAgent.service.js
│   │   ├── decisionMakingAgent.service.js
│   │   ├── dietAnalysis.service.js
│   │   └── userProfile.service.js
│   │
│   ├── Utility Services
│   │   ├── websocket.service.js    # WebSocket en tiempo real
│   │   ├── reminder.service.js     # Gestión de recordatorios
│   │   ├── tts.service.js          # Text-to-Speech
│   │   ├── message.service.js
│   │   ├── session.service.js
│   │   ├── auth.service.js
│   │   ├── conversationMemory.service.js
│   │   └── proactiveAgent.service.js
│
├── routes/                          # Rutas (Express Router)
│   ├── auth.routes.js
│   ├── chat.routes.js
│   ├── session.routes.js
│   ├── message.routes.js
│   ├── reminder.routes.js
│   ├── dietTracking.routes.js
│   ├── healthMetrics.routes.js
│   └── index.js                    # Agregador de rutas
│
├── middleware/                      # Middleware personalizado
│   ├── auth.middleware.js
│   └── error.middleware.js
│
├── libs/                            # Librerías personalizadas
│   └── WSresponse.js               # Respuestas WebSocket
│
├── utils/                           # Utilidades
│   ├── textUtils.js
│   └── validators.js
│
├── knowledge/                       # Base de conocimiento (RAG)
│   ├── knowledge.json              # Documentos
│   └── vectors.json                # Embeddings
│
├── sql/                             # Scripts SQL
│   ├── schema.sql                  # Schema de BD
│   └── migrations/
│
├── public/                          # Archivos estáticos
│
├── tests/                           # Tests (Jest)
│   └── ...
│
├── app.js                           # Configuración de Express
├── server.js                        # Punto de entrada
├── package.json                     # Dependencias
├── .env                             # Variables de entorno
├── .gitignore
└── README.md                        # Este archivo
```

---

## 🔌 API Endpoints

### 📨 Chat

| Método | Endpoint    | Descripción                               |
| ------ | ----------- | ----------------------------------------- |
| `POST` | `/api/chat` | Enviar mensaje y obtener respuesta con IA |

**Request:**

```json
{
  "userQuestion": "¿Qué puedo desayunar?",
  "sessionId": "abc-123",
  "generateAudio": true
}
```

**Response:**

```json
{
  "systemResponse": "Basado en tu diabetes...",
  "audioUrl": "data:audio/mp3;base64,...",
  "isEmergency": false,
  "agentDecision": {
    "type": "MONITOR",
    "severity": "LOW"
  },
  "frequentSymptoms": ["cansancio"],
  "recommendations": ["Medir glucosa", "Descansar"]
}
```

### 📋 Sesiones

| Método | Endpoint                | Descripción                |
| ------ | ----------------------- | -------------------------- |
| `POST` | `/api/sessions`         | Crear nueva sesión         |
| `GET`  | `/api/sessions`         | Obtener todas las sesiones |
| `GET`  | `/api/sessions/:id`     | Obtener sesión específica  |
| `GET`  | `/api/sessions/count`   | Contar total de sesiones   |
| `GET`  | `/api/sessions/recent5` | Últimas 5 sesiones         |

### 💬 Mensajes

| Método | Endpoint                | Descripción                |
| ------ | ----------------------- | -------------------------- |
| `POST` | `/api/messages`         | Crear mensaje              |
| `GET`  | `/api/messages`         | Obtener mensajes de sesión |
| `GET`  | `/api/messages/count`   | Contar total de mensajes   |
| `GET`  | `/api/messages/recent5` | Últimos 5 mensajes         |

### ⏰ Recordatorios

| Método | Endpoint                 | Descripción             |
| ------ | ------------------------ | ----------------------- |
| `POST` | `/api/reminders`         | Crear recordatorio      |
| `GET`  | `/api/reminders`         | Obtener recordatorios   |
| `GET`  | `/api/reminders/count`   | Contar recordatorios    |
| `GET`  | `/api/reminders/recent5` | Últimos 5 recordatorios |
| `PUT`  | `/api/reminders/:id`     | Actualizar recordatorio |

### 🍽️ Dieta

| Método | Endpoint                     | Descripción         |
| ------ | ---------------------------- | ------------------- |
| `GET`  | `/api/diet-tracking/count`   | Contar alimentos    |
| `GET`  | `/api/diet-tracking/recent5` | Últimos 5 alimentos |

### 🏥 Salud

| Método | Endpoint                      | Descripción        |
| ------ | ----------------------------- | ------------------ |
| `GET`  | `/api/health-metrics/count`   | Contar síntomas    |
| `GET`  | `/api/health-metrics/recent5` | Últimos 5 síntomas |

---

## 🧠 Servicios Principales

### 1. **LLM Service** (`llm.service.js`)

Genera respuestas usando OpenAI GPT o Google Gemini.

```javascript
const response = await LLMService.generateResponse(userQuestion, sessionId, context);
```

### 2. **Emergency Detector** (`emergencyDetector.service.js`)

Detecta emergencias con 4 niveles de severidad:

- **CRITICAL**: Llamar 911 inmediatamente
- **HIGH**: Alerta importante (síntomas graves)
- **MEDIUM**: Síntoma moderado
- **LOW**: Síntoma leve

```javascript
const emergency = EmergencyDetectorService.detectEmergency(message);
// { isEmergency: true, severity: 'CRITICAL', keywords: [...] }
```

### 3. **Health Monitoring Agent** (`healthMonitoringAgent.service.js`)

Monitorea patrones de síntomas y genera alertas proactivas.

```javascript
const monitoring = await HealthMonitoringAgentService.monitorUserHealth(userId, sessionId, currentSymptoms);
```

### 4. **Diet Analysis** (`dietAnalysis.service.js`)

Analiza alimentos y su impacto en glucosa.

```javascript
const analysis = await DietAnalysisService.analyzeDiet(userMessage, userId, userProfile);
// { hasDietInfo: true, foods: [...], alert: "...", severity: "HIGH" }
```

### 5. **User Profile Service** (`userProfile.service.js`)

Extrae y actualiza dinámicamente el perfil del usuario.

```javascript
const info = await UserProfileService.extractContextFromMessage(message, currentProfile);
// { age: 75, medical_conditions: ["diabetes"], medications: [...] }
```

### 6. **Proactive Agent** (`proactiveAgent.service.js`)

Genera mensajes proactivos personalizados.

```javascript
const message = await ProactiveAgentService.generateGreeting(userId);
// { message: "¡Buenos días Juan!", audioUrl: "..." }
```

### 7. **WebSocket Service** (`websocket.service.js`)

Maneja notificaciones en tiempo real.

```javascript
WebSocketService.sendReminderNotification(sessionId, reminder, message, audioUrl);
```

---

## 🗄️ Base de Datos

### Tablas Principales

```sql
-- Usuarios
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  user_profile JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sesiones de chat
CREATE TABLE chat_sessions (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255) UNIQUE,
  user_id INTEGER REFERENCES users(id),
  session_status VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Mensajes
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255),
  user_question TEXT,
  system_response TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Recordatorios
CREATE TABLE reminders (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255),
  title VARCHAR(255),
  description TEXT,
  scheduled_time TIMESTAMP,
  status VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Seguimiento de dieta
CREATE TABLE diet_tracking (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  food_item VARCHAR(255),
  impact VARCHAR(50),
  glucose_impact_estimate INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Métricas de salud
CREATE TABLE health_metrics (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  symptom VARCHAR(255),
  severity VARCHAR(50),
  frequency INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🔐 Seguridad

### Medidas Implementadas

✅ **Autenticación JWT**: Tokens seguros con expiración  
✅ **CORS Configurado**: Solo dominios autorizados  
✅ **Helmet**: Protección de cabeceras HTTP  
✅ **Input Validation**: Validación exhaustiva de entrada  
✅ **Error Handling**: Sin exposición de datos sensibles  
✅ **Rate Limiting**: (Recomendado en producción)  
✅ **HTTPS**: Requerido en producción  
✅ **Environment Variables**: Secretos seguros en `.env`

### Buenas Prácticas

```javascript
// ✅ CORRECTO: Usar variables de entorno
const apiKey = process.env.OPENAI_API_KEY;

// ❌ INCORRECTO: Hardcodear secretos
const apiKey = 'sk-1234567890';

// ✅ CORRECTO: Validar entrada
if (!userQuestion || typeof userQuestion !== 'string') {
  throw new Error('Invalid input');
}

// ✅ CORRECTO: Manejo de errores sin exponer detalles
catch (error) {
  console.error('Error interno:', error);
  res.status(500).json({ error: 'Error interno del servidor' });
}
```

---

## 🚀 Despliegue

### Despliegue en Vercel (Recomendado)

1. **Conectar repositorio**:

   ```bash
   vercel link
   ```

2. **Configurar variables de entorno** en Vercel Dashboard

3. **Desplegar**:
   ```bash
   vercel deploy --prod
   ```

### Despliegue en Heroku

```bash
# Login
heroku login

# Crear app
heroku create app-mayoria-backend

# Configurar variables
heroku config:set OPENAI_API_KEY=sk-...
heroku config:set DATABASE_URL=postgresql://...

# Desplegar
git push heroku main
```

### Despliegue en Docker

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["npm", "start"]
```

```bash
docker build -t app-mayoria-backend .
docker run -p 3001:3001 --env-file .env app-mayoria-backend
```

---

## 🐛 Troubleshooting

### Error: "ECONNREFUSED" en PostgreSQL

```bash
# Verificar que PostgreSQL está corriendo
sudo systemctl status postgresql

# Iniciar PostgreSQL
sudo systemctl start postgresql
```

### Error: "OPENAI_API_KEY not found"

```bash
# Verificar .env existe
cat .env

# Verificar que la variable está configurada
echo $OPENAI_API_KEY
```

### Error: "Port 3001 already in use"

```bash
# Encontrar proceso en puerto 3001
lsof -i :3001

# Matar proceso
kill -9 <PID>

# O usar puerto diferente
PORT=3002 npm run dev
```

### Error: "WebSocket connection failed"

- Verificar que Socket.io está inicializado en `server.js`
- Verificar CORS en `app.js`
- Revisar logs en consola del navegador

---

## 📚 Documentación Adicional

- [OpenAI API Docs](https://platform.openai.com/docs)
- [Express.js Guide](https://expressjs.com/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Socket.io Documentation](https://socket.io/docs/)
- [JWT.io](https://jwt.io/)

---

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Estándares de Código

- Usar **ESLint** para linting
- Seguir **Prettier** para formato
- Escribir **tests** para nuevas features
- Documentar cambios significativos

---

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

---

## 📧 Contacto y Soporte

- **Email**: soporte@mayoria.ai
- **Issues**: [GitHub Issues](https://github.com/tu-usuario/app-mayoria/issues)
- **Documentación**: [Wiki](https://github.com/tu-usuario/app-mayoria/wiki)

---

## 🙏 Agradecimientos

- OpenAI por GPT-4
- Google por Gemini
- ElevenLabs por síntesis de voz
- La comunidad de Node.js y Express

---

**Última actualización**: Octubre 2025  
**Versión**: 1.0.0  
**Estado**: ✅ Producción
