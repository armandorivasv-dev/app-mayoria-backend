import { executeQuery } from '../config/database.js';

export class MessageModel {
  static create = async (messageData) => {
    const { session_id, user_question, system_response, system_response_time } = messageData;
    const query = `
      INSERT INTO chat_messages (session_id, user_question, system_response, system_response_time)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    return executeQuery(query, [session_id, user_question, system_response, system_response_time]);
  };

  static findBySessionId = async (sessionId) => {
    const query = 'SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC';
    return executeQuery(query, [sessionId]);
  };

  static findByUserId = async (userId, limit = 50) => {
    const query = `
      SELECT cm.* FROM chat_messages cm
      INNER JOIN chat_sessions cs ON cm.session_id = cs.session_id
      WHERE cs.user_id = $1
      ORDER BY cm.created_at ASC
      LIMIT $2
    `;
    return executeQuery(query, [userId, limit]);
  };

  static getMessages = async (options = {}) => {
    const { filters = {}, sortBy = 'created_at', sortDir = 'desc', page = 0, rowsPerPage = 10 } = options;

    try {
      const whereConditions = [];
      const queryParams = [];
      let paramIndex = 1;

      // Construir filtros dinámicamente
      if (filters.user_question) {
        whereConditions.push(`s.user_question ILIKE $${paramIndex}`);
        queryParams.push(`%${filters.user_question}%`);
        paramIndex++;
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
      const query = `SELECT * FROM chat_messages s 
      ${whereClause}
      ORDER BY s.${sortBy} ${sortDir.toUpperCase()}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;

      queryParams.push(rowsPerPage, page * rowsPerPage);

      // Query para count
      const countQuery = `
      SELECT COUNT(DISTINCT s.session_id) AS count
      FROM chat_sessions s
      ${whereClause}
    `;

      const [dataRows, countRows] = await Promise.all([
        executeQuery(query, queryParams),
        executeQuery(countQuery, queryParams.slice(0, -2)),
      ]);

      return {
        data: dataRows ?? [],
        count: parseInt(countRows?.[0]?.count ?? 0),
      };
    } catch (error) {
      console.error('🚨 Messages fetch failed:', error);
      throw new Error('Unexpected error fetching messages');
    }
  };

  static getAllMessages = async () => {
    const query = 'SELECT * FROM chat_messages';
    const result = await executeQuery(query);
    return result;
  };

  static getRecent5Messages = async () => {
    const query = 'SELECT * FROM chat_messages ORDER BY created_at DESC LIMIT 5';
    const result = await executeQuery(query);
    return result ?? [];
  };

  static countAllMessages = async () => {
    const query = 'SELECT COUNT(*) FROM chat_messages';
    const result = await executeQuery(query);
    return result[0] ?? { count: 0 };
  };

  static getMessagesBySessionId = async (sessionId, limit = 5) => {
    const query = `
    SELECT * FROM chat_messages 
    WHERE session_id = $1 
    ORDER BY created_at DESC 
    LIMIT $2
  `;
    const values = [sessionId, limit];
    const result = await executeQuery(query, values);
    return result?.reverse() ?? []; // Invertir para orden cronológico
  };

  static getMessagesByUserId = async (userId, limit = 5) => {
    const query = `
    SELECT cm.* FROM chat_messages cm
    INNER JOIN chat_sessions cs ON cm.session_id = cs.session_id
    WHERE cs.user_id = $1
    ORDER BY cm.created_at DESC
    LIMIT $2
  `;
    const values = [userId, limit];
    const result = await executeQuery(query, values);
    return result?.reverse() ?? []; // Invertir para orden cronológico
  };

  static getMessagesCountByMonth = async () => {
    const query = `
    SELECT
      TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') AS month,
      COUNT(*) AS count
    FROM chat_messages
    GROUP BY DATE_TRUNC('month', created_at)
    ORDER BY DATE_TRUNC('month', created_at) DESC
  `;
    const result = await executeQuery(query);

    return (
      result?.map((row) => ({
        month: row.month,
        count: parseInt(row.count),
      })) ?? []
    );
  };
}
