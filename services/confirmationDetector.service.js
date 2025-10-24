import { MessageModel } from '../models/message.model.js';

export class ConfirmationDetectorService {
  // Palabras clave de confirmación en español
  static confirmationKeywords = [
    'si',
    'sí',
    'claro',
    'dale',
    'ok',
    'okay',
    'vale',
    'bueno',
    'de acuerdo',
    'acuerdo',
    'está bien',
    'perfecto',
    'excelente',
    'yes',
    'yeah',
    'sure',
    'absolutely',
    'definitely',
  ];

  // Palabras clave de negación
  static negationKeywords = [
    'no',
    'nope',
    'nada',
    'nunca',
    'jamás',
    'de ninguna manera',
    'para nada',
    'ni hablar',
    'ni loco',
  ];

  /**
   * Detectar si el mensaje es una confirmación o negación simple
   * @param {string} userMessage - Mensaje del usuario
   * @returns {Object} { isConfirmation: boolean, isNegation: boolean, type: 'confirmation|negation|normal' }
   */
  static detectConfirmationOrNegation(userMessage) {
    const normalizedMessage = userMessage.toLowerCase().trim();

    // Verificar si es confirmación
    if (this.confirmationKeywords.includes(normalizedMessage)) {
      return {
        isConfirmation: true,
        isNegation: false,
        type: 'confirmation',
        confidence: 1.0,
      };
    }

    // Verificar si es negación
    if (this.negationKeywords.includes(normalizedMessage)) {
      return {
        isConfirmation: false,
        isNegation: true,
        type: 'negation',
        confidence: 1.0,
      };
    }

    // Si contiene palabras de confirmación al inicio
    for (const keyword of this.confirmationKeywords) {
      if (normalizedMessage.startsWith(keyword)) {
        return {
          isConfirmation: true,
          isNegation: false,
          type: 'confirmation',
          confidence: 0.8,
        };
      }
    }

    return {
      isConfirmation: false,
      isNegation: false,
      type: 'normal',
      confidence: 0,
    };
  }

  /**
   * Obtener el último mensaje del agente para enriquecer contexto
   * @param {string} sessionId - ID de la sesión
   * @returns {Promise<string|null>} - Último mensaje del agente o null
   */
  static async getLastAgentMessage(sessionId) {
    try {
      const messages = await MessageModel.getMessagesBySessionId(sessionId, 2);

      if (messages && messages.length > 0) {
        // El último mensaje es la respuesta del sistema
        return messages[messages.length - 1]?.system_response || null;
      }
      return null;
    } catch (error) {
      console.error('Error obteniendo último mensaje del agente:', error);
      return null;
    }
  }

  /**
   * Enriquecer el mensaje del usuario con contexto de la pregunta anterior
   * @param {string} userMessage - Mensaje del usuario
   * @param {string} lastAgentMessage - Último mensaje del agente
   * @returns {string} - Mensaje enriquecido
   */
  static enrichMessageWithContext(userMessage, lastAgentMessage) {
    if (!lastAgentMessage) {
      return userMessage;
    }

    // Si el último mensaje del agente contiene una pregunta, enriquecer
    if (lastAgentMessage.includes('?')) {
      // Extraer la pregunta (todo después del último punto y antes de la pregunta)
      const questionMatch = lastAgentMessage.match(/([^.!?]*\?)/);
      if (questionMatch) {
        const question = questionMatch[1].trim();

        // Enriquecer el mensaje
        return `El usuario responde "${userMessage}" a la pregunta: "${question}"`;
      }
    }

    return userMessage;
  }

  /**
   * Procesar mensaje de usuario con detección de confirmación
   * @param {string} userMessage - Mensaje del usuario
   * @param {string} sessionId - ID de la sesión
   * @returns {Promise<Object>} - { originalMessage, enrichedMessage, type, isConfirmation, isNegation }
   */
  static async processMessage(userMessage, sessionId) {
    try {
      // [1] Detectar si es confirmación/negación
      const detection = this.detectConfirmationOrNegation(userMessage);

      // [2] Si es confirmación o negación, obtener contexto
      if (detection.type !== 'normal') {
        const lastAgentMessage = await this.getLastAgentMessage(sessionId);
        const enrichedMessage = this.enrichMessageWithContext(userMessage, lastAgentMessage);

        console.log(`✅ Confirmación detectada: "${userMessage}"`);
        console.log(`📝 Mensaje enriquecido: "${enrichedMessage}"`);

        return {
          originalMessage: userMessage,
          enrichedMessage,
          type: detection.type,
          isConfirmation: detection.isConfirmation,
          isNegation: detection.isNegation,
          confidence: detection.confidence,
          lastAgentMessage,
        };
      }

      // [3] Si es mensaje normal, retornar sin cambios
      return {
        originalMessage: userMessage,
        enrichedMessage: userMessage,
        type: 'normal',
        isConfirmation: false,
        isNegation: false,
        confidence: 0,
        lastAgentMessage: null,
      };
    } catch (error) {
      console.error('Error procesando mensaje:', error);
      return {
        originalMessage: userMessage,
        enrichedMessage: userMessage,
        type: 'normal',
        isConfirmation: false,
        isNegation: false,
        confidence: 0,
        lastAgentMessage: null,
      };
    }
  }
}
