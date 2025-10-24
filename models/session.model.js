import { executeQuery } from '../config/database.js';

export class SessionModel {
  static create = async (sessionData) => {
    const { session_id, user_ip, session_status = 'active', messages_count = 0 } = sessionData;
    const query = `
      INSERT INTO chat_sessions (session_id, user_ip, session_status, messages_count)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    return executeQuery(query, [session_id, user_ip, session_status, messages_count]);
  };

  static getSessions = async (options = {}) => {
    const { filters = {}, page = 0, rowsPerPage = 10, sortBy = 'created_at', sortDir = 'desc' } = options;
    try {
      const whereConditions = [];
      const queryParams = [];
      let paramIndex = 1;

      // Construir filtros dinámicamente
      if (filters.user_ip) {
        whereConditions.push(`s.user_ip ILIKE $${paramIndex}`);
        queryParams.push(`%${filters.user_ip}%`);
        paramIndex++;
      }

      if (filters.session_status) {
        whereConditions.push(`s.session_status = $${paramIndex}`);
        queryParams.push(filters.session_status);
        paramIndex++;
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Query principal con mensajes relacionados
      const query = `
        SELECT 
          s.*,
          COALESCE(
            JSON_AGG(
              JSON_BUILD_OBJECT(
                'id', m.id,
                'session_id', m.session_id,
                'user_question', m.user_question,
                'system_response', m.system_response,
                'system_response_time', m.system_response_time,
                'created_at', m.created_at,
                'updated_at', m.updated_at
              )
              ORDER BY m.created_at DESC
            ) FILTER (WHERE m.id IS NOT NULL),
            '[]'::json
          ) as chat_messages
        FROM chat_sessions s
        LEFT JOIN chat_messages m ON s.session_id = m.session_id
        ${whereClause}
        GROUP BY s.id, s.session_id, s.user_ip, s.session_status, s.messages_count, s.created_at, s.updated_at
        ORDER BY s.${sortBy} ${sortDir.toUpperCase()}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      queryParams.push(rowsPerPage, page * rowsPerPage);

      // Query para count
      const countQuery = `
        SELECT COUNT(DISTINCT s.session_id) as count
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
      console.error('🚨 Sessions fetch failed:', error);
      throw new Error('Unexpected error fetching sessions');
    }
  };

  static getAllSessions = async () => {
    const query = 'SELECT * FROM chat_sessions';
    const result = await executeQuery(query);
    return result;
  };

  static getRecent5Sessions = async () => {
    const query = 'SELECT * FROM chat_sessions ORDER BY created_at DESC LIMIT 5';
    const result = await executeQuery(query);
    return result ?? [];
  };

  static countAllSessions = async () => {
    const query = 'SELECT COUNT(*) FROM chat_sessions';
    const result = await executeQuery(query);
    return result[0] ?? { count: 0 };
  };

  static getSessionsCountByMonth = async () => {
    const query = `
    SELECT
      TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') AS month,
      COUNT(*) AS count
    FROM chat_sessions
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

  static findById = async (sessionId) => {
    const query = 'SELECT * FROM chat_sessions WHERE session_id = $1';
    return executeQuery(query, [sessionId]);
  };

  static update = async (sessionId, updates) => {
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
    const query = `UPDATE chat_sessions SET ${setClause} WHERE session_id = $1 RETURNING *`;
    return executeQuery(query, [sessionId, ...values]);
  };

  static linkUserToSession = async (sessionId, userId) => {
    const query = 'UPDATE chat_sessions SET user_id = $2 WHERE session_id = $1 RETURNING *';
    return executeQuery(query, [sessionId, userId]);
  };

  static getUserIdBySessionId = async (sessionId) => {
    const query = 'SELECT user_id FROM chat_sessions WHERE session_id = $1';
    const result = await executeQuery(query, [sessionId]);
    return result[0]?.user_id || null;
  };
}

// import { executeQuery } from '../config/database.js';

// export class SessionModel {
//   static create = async (sessionData) => {
//     const { session_id, user_ip, session_status = 'active', messages_count = 0 } = sessionData;
//     const query = `
//       INSERT INTO chat_sessions (session_id, user_ip, session_status, messages_count)
//       VALUES ($1, $2, $3, $4)
//       RETURNING *
//     `;
//     return executeQuery(query, [session_id, user_ip, session_status, messages_count]);
//   };

//   static findById = async (sessionId) => {
//     const query = 'SELECT * FROM chat_sessions WHERE session_id = $1';
//     return executeQuery(query, [sessionId]);
//   };

//   static update = async (sessionId, updates) => {
//     const fields = Object.keys(updates);
//     const values = Object.values(updates);
//     const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
//     const query = `UPDATE chat_sessions SET ${setClause} WHERE session_id = $1 RETURNING *`;
//     return executeQuery(query, [sessionId, ...values]);
//   };

//   static findAll = async (filters = {}, sortBy = 'created_at', sortDir = 'desc', limit = 100, offset = 0) => {
//     const whereConditions = [];
//     const queryParams = [];
//     let paramIndex = 1;

//     if (filters.user_ip) {
//       whereConditions.push(`user_ip ILIKE $${paramIndex}`);
//       queryParams.push(`%${filters.user_ip}%`);
//       paramIndex++;
//     }
//     if (filters.session_status) {
//       whereConditions.push(`session_status = $${paramIndex}`);
//       queryParams.push(filters.session_status);
//       paramIndex++;
//     }

//     const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
//     const query = `
//       SELECT * FROM chat_sessions
//       ${whereClause}
//       ORDER BY ${sortBy} ${sortDir.toUpperCase()}
//       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
//     `;
//     queryParams.push(limit, offset);

//     const countQuery = `SELECT COUNT(*) as count FROM chat_sessions ${whereClause}`;
//     const [dataResult, countResult] = await Promise.all([
//       executeQuery(query, queryParams),
//       executeQuery(countQuery, queryParams.slice(0, -2)),
//     ]);

//     return {
//       data: dataResult.data ?? [],
//       count: parseInt(countResult.data?.[0]?.count ?? 0),
//     };
//   };
// }

// // import { executeQuery } from '../config/database.js';

// // export class SessionModel {
// //   static create = async (sessionData) => {
// //     const { sessionId, userIp, status = 'active', messagesCount = 0 } = sessionData;
// //     const query = `
// //       INSERT INTO chat_sessions (session_id, user_ip, session_status, messages_count)
// //       VALUES ($1, $2, $3, $4)
// //       RETURNING *
// //     `;
// //     return executeQuery(query, [sessionId, userIp, status, messagesCount]);
// //   };

// //   static findById = async (sessionId) => {
// //     const query = 'SELECT * FROM chat_sessions WHERE session_id = $1';
// //     return executeQuery(query, [sessionId]);
// //   };

// //   static update = async (sessionId, updates) => {
// //     const fields = Object.keys(updates);
// //     const values = Object.values(updates);
// //     const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
// //     const query = `UPDATE chat_sessions SET ${setClause} WHERE session_id = $1 RETURNING *`;
// //     return executeQuery(query, [sessionId, ...values]);
// //   };

// //   static findAll = async (filters = {}, sortBy = 'created_at', sortDir = 'desc', limit = 100, offset = 0) => {
// //     const whereConditions = [];
// //     const queryParams = [];
// //     let paramIndex = 1;

// //     if (filters.userIp) {
// //       whereConditions.push(`user_ip ILIKE $${paramIndex}`);
// //       queryParams.push(`%${filters.userIp}%`);
// //       paramIndex++;
// //     }
// //     if (filters.status) {
// //       whereConditions.push(`session_status = $${paramIndex}`);
// //       queryParams.push(filters.status);
// //       paramIndex++;
// //     }

// //     const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
// //     const query = `
// //       SELECT * FROM chat_sessions
// //       ${whereClause}
// //       ORDER BY ${sortBy} ${sortDir.toUpperCase()}
// //       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
// //     `;
// //     queryParams.push(limit, offset);

// //     const countQuery = `SELECT COUNT(*) as count FROM chat_sessions ${whereClause}`;
// //     const [dataResult, countResult] = await Promise.all([
// //       executeQuery(query, queryParams),
// //       executeQuery(countQuery, queryParams.slice(0, -2)),
// //     ]);

// //     return {
// //       data: dataResult.data ?? [],
// //       count: parseInt(countResult.data?.[0]?.count ?? 0),
// //     };
// //   };
// // }
