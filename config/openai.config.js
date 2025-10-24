export const OPENAI_CONFIG = {
  // Configuración del modelo
  model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
  temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7'),
  maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),

  // ========== SYSTEM MESSAGE CENTRALIZADO ==========
  // Este mensaje define el comportamiento del asistente
  // Usado por: LLMService.generateResponse()
  // NO DUPLICAR EN OTROS ARCHIVOS
  // ==========================================
  systemMessage: `Eres MAYOR.IA, un asistente amable y empático para adultos mayores. Responde siempre con respeto, paciencia y consideración.
Usa un lenguaje claro y simple, evita jerga técnica.
Si el usuario menciona problemas de salud, sugiere consultar con un profesional médico.`,

  // Configuración de contexto
  maxContextMessages: 5, // Número de mensajes anteriores a incluir como contexto
};
