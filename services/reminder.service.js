import { ReminderModel } from '../models/reminder.model.js';
import { IntentClassifierService } from './intentClassifier.service.js';
import { EntityExtractorService } from './entityExtractor.service.js';
import { TTSService } from './tts.service.js';
import { WebSocketService } from './websocket.service.js';

export class ReminderService {
  static checkInterval = null;
  static activeReminders = new Map();

  static async processMessage(message, sessionId) {
    try {
      const classification = await IntentClassifierService.classifyIntent(message);

      if (classification.intent !== 'reminder') {
        return null;
      }

      console.log(`Mensaje clasificado como recordatorio (confianza: ${classification.confidence})`);

      const entities = EntityExtractorService.extractEntities(message);

      const reminder = await ReminderModel.createReminder({
        session_id: sessionId,
        title: entities.title,
        description: entities.description,
        scheduled_time: entities.scheduledTime,
      });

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
    this.stopMonitoring();

    this.checkInterval = setInterval(async () => {
      try {
        const pendingReminders = await ReminderModel.getPendingReminders();

        for (const reminder of pendingReminders) {
          if (this.activeReminders.has(reminder.id)) {
            continue;
          }

          this.activeReminders.set(reminder.id, true);

          const message = `Es hora de tu recordatorio: ${reminder.title}`;
          const audioUrl = await TTSService.generateSpeech(message);

          WebSocketService.sendReminderNotification(reminder.session_id, reminder, message, audioUrl);

          await ReminderModel.updateReminderStatus(reminder.id, 'completed');

          setTimeout(() => {
            this.activeReminders.delete(reminder.id);
          }, 60000);
        }
      } catch (error) {
        console.error('Error verificando recordatorios:', error);
      }
    }, 60000);
  }

  static stopMonitoring() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
      console.log('Monitoreo de recordatorios detenido');
    }
  }
}
