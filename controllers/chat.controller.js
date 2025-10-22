import ChatService from '../services/chat.service.js';
import { MessageService } from '../services/message.service.js';
import { TTSService } from '../services/tts.service.js';
//import { ttsService } from '../services/tts.service.js';
//import { reminderService } from '../services/reminder.service.js'; // Nueva importación
import { ReminderService } from '../services/reminder.service.js';

export const handleChat = async (req, res) => {
  const startTime = Date.now();

  try {
    const { userQuestion, sessionId, generateAudio = false } = req.body;

    // Validación básica
    if (!userQuestion || typeof userQuestion !== 'string' || userQuestion.trim().length === 0) {
      return res.status(400).json({ error: 'Consulta requerida y válida.' });
    }

    // Verificar si es un recordatorio
    //const reminderResult = await reminderService.processMessage(userQuestion, sessionId);

    const reminderResult = await ReminderService.processMessage(userQuestion, sessionId);

    let systemResponse;
    let audioUrl = null;

    if (reminderResult && reminderResult.isReminder) {
      // Es un recordatorio, usar el mensaje de confirmación
      systemResponse = reminderResult.message;

      // Generar audio si se solicita
      if (generateAudio) {
        try {
          audioUrl = await TTSService.generateSpeech(systemResponse);
          //audioUrl = await ttsService.generateSpeech(systemResponse);
        } catch (audioError) {
          console.error('Error generando audio:', audioError);
        }
      }
    } else {
      // No es un recordatorio, procesar normalmente con RAG
      systemResponse = await ChatService.processQuestion(userQuestion, sessionId);
      const systemResponseTime = Date.now() - startTime;

      // Generar audio si se solicita
      if (generateAudio) {
        try {
          //audioUrl = await ttsService.generateSpeech(systemResponse);
          audioUrl = await TTSService.generateSpeech(systemResponse);
        } catch (audioError) {
          console.error('Error generando audio:', audioError);
        }
      }

      // Guardar mensaje si hay sessionId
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
    }

    res.json({
      systemResponse,
      audioUrl,
      isReminder: reminderResult?.isReminder || false,
    });
  } catch (error) {
    console.error('Error en chat:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

////PREVIO A REMINDER
// import { ChatService } from '../services/chat.service.js';
// import { MessageService } from '../services/message.service.js';
// import { ttsService } from '../services/tts.service.js'; // Nueva importación

// export const handleChat = async (req, res) => {
//   const startTime = Date.now();

//   try {
//     const { userQuestion, sessionId, generateAudio = false } = req.body; // Nuevo parámetro

//     // Validación básica
//     if (!userQuestion || typeof userQuestion !== 'string' || userQuestion.trim().length === 0) {
//       return res.status(400).json({ error: 'Consulta requerida y válida.' });
//     }

//     // Procesar con RAG
//     const systemResponse = await ChatService.processQuestion(userQuestion);
//     const systemResponseTime = Date.now() - startTime;

//     // Generar audio si se solicita
//     let audioUrl = null;
//     if (generateAudio) {
//       try {
//         audioUrl = await ttsService.generateSpeech(systemResponse);
//       } catch (audioError) {
//         console.error('Error generando audio:', audioError);
//         // Continuar sin audio si hay error
//       }
//     }

//     // Guardar mensaje si hay sessionId
//     if (sessionId) {
//       try {
//         await MessageService.createMessage({
//           session_id: sessionId,
//           user_question: userQuestion.trim(),
//           system_response: systemResponse,
//           system_response_time: systemResponseTime,
//         });
//       } catch (error) {
//         console.error('Error guardando mensaje:', error);
//       }
//     }

//     res.json({
//       systemResponse,
//       audioUrl, // Incluir URL del audio si se generó
//     });
//   } catch (error) {
//     console.error('Error en chat:', error);
//     res.status(500).json({ error: 'Error interno del servidor.' });
//   }
// };

// import { ChatService } from '../services/chat.service.js';
// import { MessageService } from '../services/message.service.js';

// export const handleChat = async (req, res) => {
//   const startTime = Date.now();

//   try {
//     const { userQuestion, sessionId } = req.body;

//     // Validación básica (puedes expandir)
//     if (!userQuestion || typeof userQuestion !== 'string' || userQuestion.trim().length === 0) {
//       return res.status(400).json({ error: 'Consulta requerida y válida.' });
//     }

//     // Procesar con RAG
//     const systemResponse = await ChatService.processQuestion(userQuestion);
//     const systemResponseTime = Date.now() - startTime;

//     // Guardar mensaje local (si aplica)
//     // Nota: Adaptar MessageLocalService si es necesario, o usar MessageService del backend

//     // Manejar sesión si existe
//     if (sessionId) {
//       try {
//         await MessageService.createMessage({
//           session_id: sessionId,
//           user_question: userQuestion.trim(),
//           system_response: systemResponse,
//           system_response_time: systemResponseTime,
//         });
//       } catch (error) {
//         console.error('Error guardando mensaje:', error);
//       }
//     }

//     res.json({ systemResponse });
//   } catch (error) {
//     console.error('Error en chat:', error);
//     res.status(500).json({ error: 'Error interno del servidor.' });
//   }
// };
