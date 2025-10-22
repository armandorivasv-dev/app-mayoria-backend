//import { reminderService } from '../services/reminder.service.js';
import { ReminderService } from '../services/reminder.service.js';
import { ReminderModel } from '../models/reminder.model.js';

export const processMessageForReminders = async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message || !sessionId) {
      return res.status(400).json({ error: 'Mensaje y sessionId son requeridos' });
    }

    // const result = await reminderService.processMessage(message, sessionId);
    const result = await ReminderService.processMessage(message, sessionId);

    if (!result) {
      return res.json({ isReminder: false });
    }

    res.json(result);
  } catch (error) {
    console.error('Error procesando mensaje para recordatorios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getSessionReminders = async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId es requerido' });
    }

    const reminders = await ReminderModel.getRemindersForSession(sessionId);

    res.json({ reminders });
  } catch (error) {
    console.error('Error obteniendo recordatorios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
