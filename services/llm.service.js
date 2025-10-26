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

      // Añadir contexto si existe
      if (context) {
        fullPrompt += `Información relevante: ${context}\n\n`;
      }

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
