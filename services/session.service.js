import { SessionModel } from '../models/session.model.js';

export class SessionService {
  static createSession = async ({ session_id, user_ip }) => {
    const result = await SessionModel.create({ session_id, user_ip });
    if (result.error) throw new Error(`Failed to create session: ${result.error.message}`);
    return result[0];
  };

  static getSessionById = async (sessionId) => {
    const result = await SessionModel.findById(sessionId);
    return result[0];
  };

  static getAllSessions = async () => {
    const result = await SessionModel.getAllSessions();
    if (result.error) throw new Error(`Failed to fetch sessions: ${result.error.message}`);
    return result;
  };

  static getRecent5Sessions = async () => {
    const result = await SessionModel.getRecent5Sessions();
    if (result.error) throw new Error(`Failed to fetch recent sessions: ${result.error.message}`);
    return result;
  };

  static countAllSessions = async () => {
    const result = await SessionModel.countAllSessions();
    if (result.error) throw new Error(`Failed to count sessions: ${result.error.message}`);
    return result;
  };

  static getSessionsCountByMonth = async () => {
    const result = await SessionModel.getSessionsCountByMonth();
    if (result.error) throw new Error(`Failed to count sessions by month: ${result.error.message}`);
    return result;
  };

  static updateSessionStatus = async (sessionId, status) => {
    const result = await SessionModel.update(sessionId, { session_status: status });
    if (result.error) throw new Error(`Failed to update session: ${result.error.message}`);
    return result[0];
  };

  static getSessions = async (options = {}) => {
    const result = await SessionModel.getSessions(options);
    if (result.error) throw new Error(`Failed to fetch sessions: ${result.error.message}`);

    return result;
  };
}
