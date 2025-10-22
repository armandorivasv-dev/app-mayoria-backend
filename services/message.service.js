import { MessageModel } from '../models/message.model.js';
import { SessionModel } from '../models/session.model.js';

export class MessageService {
  static createMessage = async ({ session_id, user_question, system_response, system_response_time }) => {
    const result = await MessageModel.create({ session_id, user_question, system_response, system_response_time });
    if (result.error) throw new Error(`Failed to create message: ${result.error.message}`);

    // Actualizar contador de mensajes en la sesión
    const sessionResult = await SessionModel.findById(session_id);
    if (sessionResult?.[0]) {
      const newCount = (sessionResult[0].messages_count ?? 0) + 1;
      await SessionModel.update(session_id, { messages_count: newCount });
    }

    return result[0];
  };

  static getMessagesBySession = async (sessionId) => {
    const result = await MessageModel.findBySessionId(sessionId);
    if (result.error) throw new Error(`Failed to fetch messages: ${result.error.message}`);
    return result;
  };

  static getMessages = async (options) => {
    const result = await MessageModel.getMessages(options);
    if (result.error) throw new Error(`Failed to fetch messages: ${result.error.message}`);
    return result;
  };

  static getAllMessages = async () => {
    const result = await MessageModel.getAllMessages();
    if (result.error) throw new Error(`Failed to fetch messages: ${result.error.message}`);
    return result;
  };

  static getRecent5Messages = async () => {
    const result = await MessageModel.getRecent5Messages();
    if (result.error) throw new Error(`Failed to fetch recent messages: ${result.error.message}`);
    return result;
  };

  static countAllMessages = async () => {
    const result = await MessageModel.countAllMessages();
    if (result.error) throw new Error(`Failed to count messages: ${result.error.message}`);
    return result;
  };

  static getMessagesCountByMonth = async () => {
    const result = await MessageModel.getMessagesCountByMonth();
    if (result.error) throw new Error(`Failed to fetch messages count by month: ${result.error.message}`);
    return result;
  };

  static getMessagesBySessionId = async (sessionId, limit = 5) => {
    try {
      return await MessageModel.getMessagesBySessionId(sessionId, limit);
    } catch (error) {
      console.error('Error obteniendo mensajes por session_id:', error);
      throw error;
    }
  };
}
