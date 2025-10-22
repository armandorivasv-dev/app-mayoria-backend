import dotenv from 'dotenv';
dotenv.config();

export const LANGCHAIN_CONFIG = {
  // Configuración de OpenAI
  llm: {
    model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
    temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7'),
    maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),
  },

  // Configuración de embeddings
  embeddings: {
    model: 'text-embedding-ada-002',
    dimensions: 1536,
  },

  // Configuración de memoria de conversación
  memory: {
    maxMessages: 5, // Número de mensajes anteriores a recordar
    returnMessages: true,
  },

  // Configuración de recuperación
  retrieval: {
    k: 3, // Número de documentos a recuperar
    scoreThreshold: 0.5, // Umbral mínimo de similitud
  },

  // Mensajes de sistema
  systemMessages: {
    default:
      'Eres un asistente amable y paciente especializado en ayudar a adultos mayores. Proporciona respuestas claras, concisas y fáciles de entender. Evita jerga técnica y explica los conceptos de manera sencilla. Si no estás seguro de una respuesta, indícalo claramente en lugar de inventar información.',
    fallback:
      'Lo siento, no tengo información sobre eso en mi base de conocimientos. ¿Puedo ayudarte con algo más relacionado con pensiones, salud o beneficios para adultos mayores?',
  },
};
