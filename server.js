import 'dotenv/config';
import http from 'http';
import app from './app.js';
import { APP_CONFIG } from './config/app.config.js';
import { WebSocketService } from './services/websocket.service.js';
import { ReminderService } from './services/reminder.service.js';
import { IntentClassifierService } from './services/intentClassifier.service.js';

const server = http.createServer(app);

// Inicializar WebSockets
WebSocketService.initialize(server);

// Inicializar clasificador de intenciones
IntentClassifierService.initialize()
  .then(() => {
    console.log('Clasificador de intenciones inicializado');

    // Iniciar monitoreo de recordatorios una vez inicializado el clasificador
    ReminderService.startMonitoring();
  })
  .catch((error) => {
    console.error('Error inicializando clasificador:', error);
  });

server.listen(APP_CONFIG.PORT, () => {
  console.log(`Backend running on port ${APP_CONFIG.PORT}`);
});

// import 'dotenv/config';
// import http from 'http';
// import app from './app.js';
// import { APP_CONFIG } from './config/app.config.js';
// import { webSocketService } from './services/websocket.service.js';
// import { reminderService } from './services/reminder.service.js';
// import { intentClassifierService } from './services/intentClassifier.service.js';

// const server = http.createServer(app);

// // Inicializar WebSockets
// webSocketService.initialize(server);

// // Inicializar clasificador de intenciones
// intentClassifierService
//   .initialize()
//   .then(() => {
//     console.log('Clasificador de intenciones inicializado');

//     // Iniciar monitoreo de recordatorios una vez inicializado el clasificador
//     reminderService.startMonitoring();
//   })
//   .catch((error) => {
//     console.error('Error inicializando clasificador:', error);
//   });

// server.listen(APP_CONFIG.PORT, () => {
//   console.log(`Backend running on port ${APP_CONFIG.PORT}`);
// });

////PREV TO FEATURE REMINDER
// import 'dotenv/config';
// import app from './app.js';
// import { APP_CONFIG } from './config/app.config.js';

// app.listen(APP_CONFIG.PORT, () => {
//   console.log(`Backend running on port ${APP_CONFIG.PORT}`);
// });
