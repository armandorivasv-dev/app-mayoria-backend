import { ChatService } from '../services/chat.service.js';
import { MessageService } from '../services/message.service.js';

export const handleChat = async (req, res) => {
  const startTime = Date.now();

  try {
    const { userQuestion, sessionId } = req.body;

    // Validación básica (puedes expandir)
    if (!userQuestion || typeof userQuestion !== 'string' || userQuestion.trim().length === 0) {
      return res.status(400).json({ error: 'Consulta requerida y válida.' });
    }

    // Procesar con RAG
    const systemResponse = await ChatService.processQuestion(userQuestion);
    const systemResponseTime = Date.now() - startTime;

    // Guardar mensaje local (si aplica)
    // Nota: Adaptar MessageLocalService si es necesario, o usar MessageService del backend

    // Manejar sesión si existe
    if (sessionId) {
      try {
        await MessageService.createMessage({
          session_id: sessionId,
          user_question: userQuestion.trim(),
          system_response: systemResponse,
          system_response_time: systemResponseTime,
        });
      } catch (error) {
        console.error('Error guardando mensaje:', error);
      }
    }

    res.json({ systemResponse });
  } catch (error) {
    console.error('Error en chat:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
