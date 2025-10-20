import { executeQuery } from '../config/database.js';

export class ReminderModel {
  static async createReminder({ session_id, title, description, scheduled_time }) {
    const query = `
      INSERT INTO reminders (session_id, title, description, scheduled_time)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const result = await executeQuery(query, [session_id, title, description, scheduled_time]);
    return result[0]; // Devuelve el primer elemento del array de resultados
  }

  static async getPendingReminders() {
    const now = new Date();

    const query = `
      SELECT r.*, s.user_ip
      FROM reminders r
      JOIN chat_sessions s ON r.session_id = s.session_id
      WHERE r.status = 'pending' AND r.scheduled_time <= $1
      ORDER BY r.scheduled_time ASC
    `;

    return await executeQuery(query, [now]);
  }

  static async updateReminderStatus(id, status) {
    const query = `
      UPDATE reminders
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await executeQuery(query, [status, id]);
    return result[0]; // Devuelve el primer elemento del array de resultados
  }

  static async getRemindersForSession(sessionId) {
    const query = `
      SELECT *
      FROM reminders
      WHERE session_id = $1
      ORDER BY scheduled_time DESC
    `;

    return await executeQuery(query, [sessionId]);
  }
}
