import { MessageService } from './message.service.js';
import { OPENAI_CONFIG } from '../config/openai.config.js';

export class ConversationMemoryService {
  static async getConversationHistory(sessionId) {
    try {
      const messages = await MessageService.getMessagesBySessionId(sessionId, OPENAI_CONFIG.maxContextMessages);
      return messages;
    } catch (error) {
      console.error('Error obteniendo historial de conversación:', error);
      return [];
    }
  }

  static formatHistoryForLLM(messages) {
    if (!messages || messages.length === 0) {
      return [];
    }

    return messages.map((msg) => ({
      role: msg.user_question ? 'user' : 'assistant',
      content: msg.user_question || msg.system_response,
    }));
  }
}
// import { MessageService } from './message.service.js';
// import { OPENAI_CONFIG } from '../config/openai.config.js';

// class ConversationMemoryService {
//   /**
//    * Obtiene el historial de conversación para una sesión
//    * @param {string} sessionId - ID de la sesión
//    * @returns {Promise<Array>} - Historial de mensajes
//    */
//   async getConversationHistory(sessionId) {
//     try {
//       // Obtener los últimos N mensajes para la sesión
//       const messages = await MessageService.getMessagesBySessionId(sessionId, OPENAI_CONFIG.maxContextMessages);

//       return messages;
//     } catch (error) {
//       console.error('Error obteniendo historial de conversación:', error);
//       return [];
//     }
//   }

//   /**
//    * Formatea el historial de conversación para el LLM
//    * @param {Array} messages - Mensajes de la conversación
//    * @returns {Array} - Mensajes formateados para LangChain
//    */
//   formatHistoryForLLM(messages) {
//     if (!messages || messages.length === 0) {
//       return [];
//     }

//     return messages.map((msg) => ({
//       role: msg.user_question ? 'user' : 'assistant',
//       content: msg.user_question || msg.system_response,
//     }));
//   }
// }

// export const conversationMemoryService = new ConversationMemoryService();
