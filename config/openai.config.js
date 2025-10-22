export const OPENAI_CONFIG = {
  // Configuración del modelo
  model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
  temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7'),
  maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),

  // Configuración del sistema
  systemMessage:
    'Eres un asistente amable y paciente especializado en ayudar a adultos mayores. Proporciona respuestas claras, concisas y fáciles de entender. Evita jerga técnica y explica los conceptos de manera sencilla.',

  // Configuración de contexto
  maxContextMessages: 5, // Número de mensajes anteriores a incluir como contexto
};
