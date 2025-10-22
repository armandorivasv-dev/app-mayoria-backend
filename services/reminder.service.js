import { ReminderModel } from '../models/reminder.model.js';
//import { intentClassifierService } from './intentClassifier.service.js';
import { IntentClassifierService } from './intentClassifier.service.js';
//import { entityExtractorService } from './entityExtractor.service.js';
import { EntityExtractorService } from './entityExtractor.service.js';
import { TTSService } from './tts.service.js';
//import { ttsService } from './tts.service.js';
import { WebSocketService } from './websocket.service.js';
//import { webSocketService } from './websocket.service.js';

export class ReminderService {
  static checkInterval = null;
  static activeReminders = new Map();

  static async processMessage(message, sessionId) {
    try {
      // Paso 1: Clasificar la intención del mensaje
      const classification = await IntentClassifierService.classifyIntent(message);
      //const classification = await intentClassifierService.classifyIntent(message);

      // Si no es un recordatorio, retornar null
      if (classification.intent !== 'reminder') {
        return null;
      }

      console.log(`Mensaje clasificado como recordatorio (confianza: ${classification.confidence})`);

      // Paso 2: Extraer entidades (fecha, hora, título)
      //const entities = entityExtractorService.extractEntities(message);
      const entities = EntityExtractorService.extractEntities(message);

      // Paso 3: Crear recordatorio en la base de datos
      const reminder = await ReminderModel.createReminder({
        session_id: sessionId,
        title: entities.title,
        description: entities.description,
        scheduled_time: entities.scheduledTime,
      });

      // Formatear fecha para respuesta
      const formattedTime = entities.scheduledTime.toLocaleString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      return {
        isReminder: true,
        reminder,
        formattedTime,
        message: `He creado un recordatorio para "${entities.title}" programado para ${formattedTime}`,
      };
    } catch (error) {
      console.error('Error procesando mensaje para recordatorio:', error);
      return null;
    }
  }

  static async startMonitoring() {
    // Detener cualquier monitoreo previo
    this.stopMonitoring();

    // Verificar recordatorios cada minuto
    this.checkInterval = setInterval(async () => {
      try {
        const pendingReminders = await ReminderModel.getPendingReminders();

        for (const reminder of pendingReminders) {
          // Evitar notificar el mismo recordatorio múltiples veces
          if (this.activeReminders.has(reminder.id)) {
            continue;
          }

          // Marcar como activo
          this.activeReminders.set(reminder.id, true);

          // Generar mensaje de voz
          const message = `Es hora de tu recordatorio: ${reminder.title}`;
          const audioUrl = await TTSService.generateSpeech(message);
          //const audioUrl = await ttsService.generateSpeech(message);

          // Emitir evento por WebSocket
          WebSocketService.sendReminderNotification(reminder.session_id, reminder, message, audioUrl);
          //webSocketService.sendReminderNotification(reminder.session_id, reminder, message, audioUrl);

          // Actualizar estado del recordatorio
          await ReminderModel.updateReminderStatus(reminder.id, 'completed');

          // Eliminar de activos después de un tiempo
          setTimeout(() => {
            this.activeReminders.delete(reminder.id);
          }, 60000); // 1 minuto
        }
      } catch (error) {
        console.error('Error verificando recordatorios:', error);
      }
    }, 60000); // Verificar cada minuto

    console.log('Monitoreo de recordatorios iniciado');
  }

  static stopMonitoring() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
      console.log('Monitoreo de recordatorios detenido');
    }
  }
}

// import { ReminderModel } from '../models/reminder.model.js';
// import { intentClassifierService } from './intentClassifier.service.js';
// import { entityExtractorService } from './entityExtractor.service.js';
// import { ttsService } from './tts.service.js';
// import { webSocketService } from './websocket.service.js';

// class ReminderService {
//   constructor() {
//     this.checkInterval = null;
//     this.activeReminders = new Map(); // Para evitar notificar múltiples veces
//   }

//   async processMessage(message, sessionId) {
//     try {
//       // Paso 1: Clasificar la intención del mensaje
//       const classification = await intentClassifierService.classifyIntent(message);

//       // Si no es un recordatorio, retornar null
//       if (classification.intent !== 'reminder') {
//         return null;
//       }

//       console.log(`Mensaje clasificado como recordatorio (confianza: ${classification.confidence})`);

//       // Paso 2: Extraer entidades (fecha, hora, título)
//       const entities = entityExtractorService.extractEntities(message);

//       // Paso 3: Crear recordatorio en la base de datos
//       const reminder = await ReminderModel.createReminder({
//         session_id: sessionId,
//         title: entities.title,
//         description: entities.description,
//         scheduled_time: entities.scheduledTime,
//       });

//       // Formatear fecha para respuesta
//       const formattedTime = entities.scheduledTime.toLocaleString('es-ES', {
//         weekday: 'long',
//         year: 'numeric',
//         month: 'long',
//         day: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit',
//       });

//       return {
//         isReminder: true,
//         reminder,
//         formattedTime,
//         message: `He creado un recordatorio para "${entities.title}" programado para ${formattedTime}`,
//       };
//     } catch (error) {
//       console.error('Error procesando mensaje para recordatorio:', error);
//       return null;
//     }
//   }

//   async startMonitoring() {
//     // Detener cualquier monitoreo previo
//     this.stopMonitoring();

//     // Verificar recordatorios cada minuto
//     this.checkInterval = setInterval(async () => {
//       try {
//         const pendingReminders = await ReminderModel.getPendingReminders();

//         for (const reminder of pendingReminders) {
//           // Evitar notificar el mismo recordatorio múltiples veces
//           if (this.activeReminders.has(reminder.id)) {
//             continue;
//           }

//           // Marcar como activo
//           this.activeReminders.set(reminder.id, true);

//           // Generar mensaje de voz
//           const message = `Es hora de tu recordatorio: ${reminder.title}`;
//           const audioUrl = await ttsService.generateSpeech(message);

//           // Emitir evento por WebSocket
//           webSocketService.sendReminderNotification(reminder.session_id, reminder, message, audioUrl);

//           // Actualizar estado del recordatorio
//           await ReminderModel.updateReminderStatus(reminder.id, 'completed');

//           // Eliminar de activos después de un tiempo
//           setTimeout(() => {
//             this.activeReminders.delete(reminder.id);
//           }, 60000); // 1 minuto
//         }
//       } catch (error) {
//         console.error('Error verificando recordatorios:', error);
//       }
//     }, 60000); // Verificar cada minuto

//     console.log('Monitoreo de recordatorios iniciado');
//   }

//   stopMonitoring() {
//     if (this.checkInterval) {
//       clearInterval(this.checkInterval);
//       this.checkInterval = null;
//       console.log('Monitoreo de recordatorios detenido');
//     }
//   }
// }

// export const reminderService = new ReminderService();
