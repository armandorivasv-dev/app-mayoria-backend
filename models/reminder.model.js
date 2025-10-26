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

  /**
   * Contar total de recordatorios
   * @returns {Promise<Object>} - Objeto con count
   */
  static async countAllReminders() {
    try {
      const query = 'SELECT COUNT(*) FROM reminders';
      const result = await executeQuery(query);
      return result[0] ?? { count: 0 };
    } catch (error) {
      console.error('❌ Error contando recordatorios:', error);
      return { count: 0 };
    }
  }

  /**
   * Obtener últimos 5 recordatorios
   * @returns {Promise<Array>} - Lista de últimos recordatorios
   */
  static async getRecent5Reminders() {
    try {
      const query = `
        SELECT 
          id,
          session_id,
          title,
          description,
          scheduled_time,
          status,
          created_at
        FROM reminders 
        ORDER BY created_at DESC 
        LIMIT 5
      `;
      const result = await executeQuery(query);
      return result ?? [];
    } catch (error) {
      console.error('❌ Error obteniendo últimos recordatorios:', error);
      return [];
    }
  }
}
