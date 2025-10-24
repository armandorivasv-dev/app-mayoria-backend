import { ChatOpenAI } from '@langchain/openai';
import { OPENAI_CONFIG } from '../config/openai.config.js';
import { ConversationMemoryService } from './conversationMemory.service.js';

export class LLMService {
  static model = new ChatOpenAI({
    modelName: OPENAI_CONFIG.model,
    openAIApiKey: process.env.OPENAI_API_KEY,
    temperature: OPENAI_CONFIG.temperature,
    maxTokens: OPENAI_CONFIG.maxTokens,
  });

  static async generateResponse(userQuestion, sessionId, context = '') {
    try {
      // Obtener historial de conversación
      const conversationHistory = await ConversationMemoryService.getConversationHistory(sessionId);

      // Construir el prompt con el historial y la pregunta actual
      let fullPrompt = '';

      // ========== INSTRUCCIÓN AL LLM (desde config centralizado) ==========
      fullPrompt += OPENAI_CONFIG.systemMessage + '\n\n';
      // ========== FIN INSTRUCCIÓN =========="

      // Añadir contexto si existe
      if (context) {
        fullPrompt += `Información relevante: ${context}\n\n`;
      }

      // ========== NUEVA LÓGICA: INCLUIR HISTORIAL COMPLETO ==========
      // Añadir historial de conversación (últimos 5 mensajes para contexto)
      if (conversationHistory && conversationHistory.length > 0) {
        fullPrompt += 'Historial de conversación reciente:\n';

        // Tomar solo los últimos 5 mensajes para no saturar el prompt
        const recentMessages = conversationHistory.slice(-5);

        recentMessages.forEach((msg) => {
          fullPrompt += `Usuario: ${msg.user_question}\n`;
          if (msg.system_response) {
            fullPrompt += `${msg.system_response}\n`;
          }
        });
        fullPrompt += '\n';
      }
      // ========== FIN HISTORIAL ==========

      // Añadir pregunta actual
      fullPrompt += `Nueva pregunta: ${userQuestion}\n`;

      // Generar respuesta
      const response = await this.model.invoke(fullPrompt);

      return response.content;
    } catch (error) {
      console.error('Error generando respuesta con LLM:', error);
      throw new Error('No se pudo generar una respuesta. Por favor, intenta nuevamente.');
    }
  }
}

////BEFORE CONFIRMACIÓN DETECCIÓN

// import { ChatOpenAI } from '@langchain/openai';
// import { OPENAI_CONFIG } from '../config/openai.config.js';
// import { ConversationMemoryService } from './conversationMemory.service.js';

// export class LLMService {
//   static model = new ChatOpenAI({
//     modelName: OPENAI_CONFIG.model,
//     openAIApiKey: process.env.OPENAI_API_KEY,
//     temperature: OPENAI_CONFIG.temperature,
//     maxTokens: OPENAI_CONFIG.maxTokens,
//   });

//   static async generateResponse(userQuestion, sessionId, context = '') {
//     try {
//       // Obtener historial de conversación
//       const conversationHistory = await ConversationMemoryService.getConversationHistory(sessionId);

//       // Construir el prompt con el historial y la pregunta actual
//       let fullPrompt = '';

//       // ========== NUEVA LÓGICA: INSTRUCCIÓN AL LLM ==========
//       // Agregar instrucción para que el LLM sea empático y considerado
//       fullPrompt += `Eres MAYOR.IA, un asistente amable y empático para adultos mayores.
// Responde siempre con respeto, paciencia y consideración.
// Usa un lenguaje claro y simple, evita jerga técnica.
// Si el usuario menciona problemas de salud, sugiere consultar con un profesional médico.

// `;
//       // ========== FIN DE NUEVA LÓGICA ==========

//       // Añadir contexto si existe
//       if (context) {
//         fullPrompt += `Información relevante: ${context}\n\n`;
//       }

//       // Añadir historial de conversación
//       if (conversationHistory && conversationHistory.length > 0) {
//         fullPrompt += 'Historial de conversación:\n';
//         conversationHistory.forEach((msg) => {
//           fullPrompt += `Usuario: ${msg.user_question}\n`;
//           if (msg.system_response) {
//             fullPrompt += `Asistente: ${msg.system_response}\n`;
//           }
//         });
//         fullPrompt += '\n';
//       }

//       // Añadir pregunta actual
//       fullPrompt += `Nueva pregunta: ${userQuestion}\n`;

//       // Generar respuesta
//       const response = await this.model.invoke(fullPrompt);

//       return response.content;
//     } catch (error) {
//       console.error('Error generando respuesta con LLM:', error);
//       throw new Error('No se pudo generar una respuesta. Por favor, intenta nuevamente.');
//     }
//   }
// }

////BEFORE CONTEXT PERSISTENT
// import { ChatOpenAI } from '@langchain/openai';
// import { OPENAI_CONFIG } from '../config/openai.config.js';
// import { ConversationMemoryService } from './conversationMemory.service.js';
// //import { conversationMemoryService } from './conversationMemory.service.js';

// export class LLMService {
//   static model = new ChatOpenAI({
//     modelName: OPENAI_CONFIG.model,
//     openAIApiKey: process.env.OPENAI_API_KEY,
//     temperature: OPENAI_CONFIG.temperature,
//     maxTokens: OPENAI_CONFIG.maxTokens,
//   });

//   static async generateResponse(userQuestion, sessionId, context = '') {
//     try {
//       // Obtener historial de conversación
//       const conversationHistory = await ConversationMemoryService.getConversationHistory(sessionId);
//       //const conversationHistory = await conversationMemoryService.getConversationHistory(sessionId);

//       // Construir el prompt con el historial y la pregunta actual
//       let fullPrompt = '';

//       // Añadir contexto si existe
//       if (context) {
//         fullPrompt += `Información relevante: ${context}\n\n`;
//       }

//       // Añadir historial de conversación
//       if (conversationHistory && conversationHistory.length > 0) {
//         fullPrompt += 'Historial de conversación:\n';
//         conversationHistory.forEach((msg) => {
//           fullPrompt += `Usuario: ${msg.user_question}\n`;
//           if (msg.system_response) {
//             fullPrompt += `Asistente: ${msg.system_response}\n`;
//           }
//         });
//         fullPrompt += '\n';
//       }

//       // Añadir pregunta actual
//       fullPrompt += `Nueva pregunta: ${userQuestion}\n`;

//       // Generar respuesta
//       const response = await this.model.invoke(fullPrompt);

//       return response.content;
//     } catch (error) {
//       console.error('Error generando respuesta con LLM:', error);
//       throw new Error('No se pudo generar una respuesta. Por favor, intenta nuevamente.');
//     }
//   }
// }

// class LLMService {
//   constructor() {
//     this.model = new ChatOpenAI({
//       modelName: OPENAI_CONFIG.model,
//       openAIApiKey: process.env.OPENAI_API_KEY,
//       temperature: OPENAI_CONFIG.temperature,
//       maxTokens: OPENAI_CONFIG.maxTokens,
//     });
//   }

//   async generateResponse(userQuestion, sessionId, context = '') {
//     try {
//       // Obtener historial de conversación
//       const conversationHistory = await conversationMemoryService.getConversationHistory(sessionId);

//       // Construir el prompt con el historial y la pregunta actual
//       let fullPrompt = '';

//       // Añadir contexto si existe
//       if (context) {
//         fullPrompt += `Información relevante: ${context}\n\n`;
//       }

//       // Añadir historial de conversación
//       if (conversationHistory && conversationHistory.length > 0) {
//         fullPrompt += 'Historial de conversación:\n';
//         conversationHistory.forEach((msg) => {
//           fullPrompt += `Usuario: ${msg.user_question}\n`;
//           if (msg.system_response) {
//             fullPrompt += `Asistente: ${msg.system_response}\n`;
//           }
//         });
//         fullPrompt += '\n';
//       }

//       // Añadir pregunta actual
//       fullPrompt += `Nueva pregunta: ${userQuestion}\n`;

//       // Generar respuesta
//       const response = await this.model.invoke(fullPrompt);

//       return response.content;
//     } catch (error) {
//       console.error('Error generando respuesta con LLM:', error);
//       throw new Error('No se pudo generar una respuesta. Por favor, intenta nuevamente.');
//     }
//   }
// }

// export const llmService = new LLMService();
