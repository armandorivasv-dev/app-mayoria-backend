//import { reminderService } from '../services/reminder.service.js';
import { ReminderService } from '../services/reminder.service.js';
import { ReminderModel } from '../models/reminder.model.js';
import { WSresponse } from '../libs/WSresponse.js';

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

export const countAllReminders = async (req, res, next) => {
  try {
    const result = await ReminderModel.countAllReminders();
    const response = new WSresponse(result, 'Conteo de recordatorios obtenido exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al contar recordatorios: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getRecent5Reminders = async (req, res, next) => {
  try {
    const result = await ReminderModel.getRecent5Reminders();
    const response = new WSresponse(result, 'Últimos 5 recordatorios obtenidos exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener últimos recordatorios: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};
