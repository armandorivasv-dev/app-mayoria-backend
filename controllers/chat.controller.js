import ChatService from '../services/chat.service.js';
import { MessageService } from '../services/message.service.js';
import { TTSService } from '../services/tts.service.js';
import { ReminderService } from '../services/reminder.service.js';
import { UserProfileService } from '../services/userProfile.service.js';
import { SessionModel } from '../models/session.model.js';
import { EmergencyDetectorService } from '../services/emergencyDetector.service.js';
import { ConfirmationDetectorService } from '../services/confirmationDetector.service.js';
import { DecisionMakingAgentService } from '../services/decisionMakingAgent.service.js';
import { HealthMonitoringAgentService } from '../services/healthMonitoringAgent.service.js';

export const handleChat = async (req, res) => {
  const startTime = Date.now();

  try {
    const { userQuestion, sessionId, generateAudio = false } = req.body;

    // Validación básica
    if (!userQuestion || typeof userQuestion !== 'string' || userQuestion.trim().length === 0) {
      return res.status(400).json({ error: 'Consulta requerida y válida.' });
    }

    // ========== DETECCIÓN DE EMERGENCIAS CRÍTICAS ==========
    // ⭐ PASO 1: Solo retornar inmediatamente para CRITICAL
    // HIGH/MEDIUM/LOW se procesan en DecisionMakingAgent
    const emergencyDetection = EmergencyDetectorService.detectEmergency(userQuestion);

    if (emergencyDetection.severity === 'CRITICAL') {
      console.log('🚨 [chat.controller] EMERGENCIA CRÍTICA detectada - Retornando inmediatamente');

      // Obtener user_id para registrar el evento
      let userId = await SessionModel.getUserIdBySessionId(sessionId);
      if (!userId) {
        userId = 1;
        await SessionModel.linkUserToSession(sessionId, userId);
      }

      // Registrar el evento de emergencia
      EmergencyDetectorService.recordEmergencyEvent(
        userId,
        emergencyDetection.severity,
        userQuestion,
        emergencyDetection.keywords
      );

      // Generar respuesta de alerta
      const systemResponse = EmergencyDetectorService.generateEmergencyResponse(emergencyDetection.severity);

      // Generar audio si se solicita
      let audioUrl = null;
      if (generateAudio) {
        try {
          audioUrl = await TTSService.generateSpeech(systemResponse);
        } catch (audioError) {
          console.error('Error generando audio:', audioError);
        }
      }

      // Retornar alerta de emergencia SOLO para CRITICAL
      return res.json({
        systemResponse,
        audioUrl,
        isEmergency: true,
        emergencySeverity: emergencyDetection.severity,
        emergencyKeywords: emergencyDetection.keywords,
      });
    }
    // ========== FIN DETECCIÓN DE EMERGENCIAS CRÍTICAS ==========

    // Verificar si es un recordatorio
    const reminderResult = await ReminderService.processMessage(userQuestion, sessionId);

    let systemResponse;
    let audioUrl = null;
    let agentAlert = null;
    let agentResult = null;

    if (reminderResult && reminderResult.isReminder) {
      // Es un recordatorio, usar el mensaje de confirmación
      systemResponse = reminderResult.message;

      // Generar audio si se solicita
      if (generateAudio) {
        try {
          audioUrl = await TTSService.generateSpeech(systemResponse);
        } catch (audioError) {
          console.error('Error generando audio:', audioError);
        }
      }
    } else {
      // ========== NUEVA LÓGICA: CONTEXTO PERSISTENTE + CONFIRMACIÓN ==========

      // [PASO 1] Obtener user_id desde session_id
      let userId = await SessionModel.getUserIdBySessionId(sessionId);

      if (!userId) {
        userId = 1;
        await SessionModel.linkUserToSession(sessionId, userId);
        console.log(`✅ Sesión ${sessionId} vinculada a usuario ${userId}`);
      }

      // [PASO 2] Obtener perfil actual del usuario
      const userProfile = await UserProfileService.getProfile(userId);
      console.log('📋 Perfil actual del usuario:', userProfile);

      // [PASO 3] ⭐ NUEVA LÓGICA: DETECCIÓN DE CONFIRMACIÓN
      const confirmationResult = await ConfirmationDetectorService.processMessage(userQuestion, sessionId);

      // Usar el mensaje enriquecido si es confirmación/negación
      let processedQuestion = confirmationResult.enrichedMessage;
      console.log(`📨 Pregunta procesada: "${processedQuestion}"`);

      // [PASO 4] Extraer información nueva del mensaje
      console.log('🔍 Extrayendo información del mensaje:', processedQuestion);
      const newInfo = await UserProfileService.extractContextFromMessage(processedQuestion, userProfile);
      console.log('📊 Información extraída:', newInfo);
      console.log('📊 ¿Hay información nueva?', Object.keys(newInfo).length > 0);

      // [PASO 5] Si hay información nueva, actualizar el perfil en BD
      if (newInfo && Object.keys(newInfo).length > 0) {
        console.log('💾 Guardando perfil en BD con:', newInfo);
        try {
          const updatedProfile = await UserProfileService.updateProfile(userId, newInfo);
          console.log('✅ Perfil actualizado en BD. Retornado:', updatedProfile);

          // ⭐ ACTUALIZAR EL PERFIL EN MEMORIA PARA USARLO EN ESTE REQUEST
          Object.assign(userProfile, updatedProfile);
          console.log('✅ Perfil actualizado en memoria:', userProfile);
        } catch (error) {
          console.error('❌ Error actualizando perfil:', error);
        }
      } else {
        console.log('⚠️ No hay información nueva para guardar');
      }

      // [PASO 6] Enriquecer el prompt con el contexto del usuario
      const enrichedPrompt = UserProfileService.enrichPromptWithContext(processedQuestion, userProfile);

      // ========== FIN DE NUEVA LÓGICA ==========

      // No es un recordatorio, procesar normalmente con RAG
      systemResponse = await ChatService.processQuestion(enrichedPrompt, sessionId);
      const systemResponseTime = Date.now() - startTime;

      // ⭐ GUARDAR MENSAJE ANTES DE PROCESAR CON AGENTES
      // Esto es importante para que HealthMonitoringAgent pueda acceder al historial
      if (sessionId) {
        try {
          await MessageService.createMessage({
            session_id: sessionId,
            user_question: userQuestion.trim(),
            system_response: systemResponse,
            system_response_time: systemResponseTime,
          });
          console.log('✅ Mensaje guardado en BD antes de procesar con agentes');
        } catch (error) {
          console.error('Error guardando mensaje:', error);
        }
      }

      // ========== ⭐ NUEVA LÓGICA: DECISION MAKING AGENT ==========
      // [PASO 1] Procesar respuesta del usuario con el agente de decisiones
      console.log('\n⭐ [chat.controller] Iniciando DecisionMakingAgent...');
      agentResult = await DecisionMakingAgentService.processUserResponse(userQuestion, userId, userProfile);

      console.log('✅ [chat.controller] Resultado del agente:', agentResult);

      // [PASO 2] ⭐ Si el agente detectó HIGH/CRITICAL, mostrar alerta pero SIN botones 911
      if (agentResult.isEmergency) {
        console.log('⚠️ [chat.controller] Síntoma importante (HIGH) detectado por agente');
        // Generar audio si se solicita
        if (generateAudio) {
          try {
            audioUrl = await TTSService.generateSpeech(systemResponse);
          } catch (audioError) {
            console.error('Error generando audio:', audioError);
          }
        }
        // Para HIGH: mostrar alerta pero SIN botones 911 (solo para CRITICAL)
        return res.json({
          systemResponse,
          audioUrl,
          isEmergency: false, // ⭐ NO es emergencia real (no mostrar botones 911)
          agentDecision: {
            type: 'ALERT_HIGH',
            severity: agentResult.severity,
            priority: 'HIGH',
          },
          frequentSymptoms: agentResult.executionResult?.frequentSymptoms,
          patternDetected: agentResult.executionResult?.frequentSymptoms?.length > 0,
        });
      }

      // [PASO 3] ⭐ Si el agente detectó un patrón o síntoma importante (MEDIUM/LOW), enriquecer respuesta
      if (agentResult.decision && agentResult.decision.shouldTriggerMonitoring) {
        console.log('🔔 [chat.controller] Agente detectó síntoma importante - Iniciando monitoreo');

        // Ejecutar monitoreo de salud
        const healthMonitoring = await HealthMonitoringAgentService.monitorUserHealth(userId, sessionId);

        if (healthMonitoring.monitored && healthMonitoring.alert.hasAlert) {
          agentAlert = healthMonitoring.alert;
          console.log('⚠️ [chat.controller] Alerta de monitoreo generada:', agentAlert);
        }
      }

      // ========== FIN NUEVA LÓGICA ==========

      // Generar audio si se solicita
      if (generateAudio) {
        try {
          audioUrl = await TTSService.generateSpeech(systemResponse);
        } catch (audioError) {
          console.error('Error generando audio:', audioError);
        }
      }
    }

    // ========== RESPUESTA ENRIQUECIDA CON AGENTE ==========
    const response = {
      systemResponse,
      audioUrl,
      isReminder: reminderResult?.isReminder || false,
    };

    // Agregar información del agente SOLO si hay síntomas detectados
    if (agentResult && !agentResult.isEmergency && agentResult.analysis?.symptoms?.length > 0) {
      response.agentDecision = {
        type: agentResult.decision?.type || 'RESPOND_WITH_INFO',
        severity: agentResult.severityEvaluation?.severity || 'LOW',
        priority: agentResult.decision?.priority || 'NORMAL',
      };

      // Si hay síntomas frecuentes detectados
      if (agentResult.executionResult?.frequentSymptoms && agentResult.executionResult.frequentSymptoms.length > 0) {
        response.frequentSymptoms = agentResult.executionResult.frequentSymptoms;
        response.patternDetected = true;
        console.log('📊 [chat.controller] Síntomas frecuentes incluidos en respuesta:', response.frequentSymptoms);
      }
    }

    // Agregar alerta de monitoreo si existe
    if (agentAlert) {
      response.healthAlert = {
        message: agentAlert.message,
        severity: agentAlert.severity,
        recommendations: agentAlert.recommendations,
        actionType: agentAlert.actionType,
      };
    }

    return res.json(response);
    // ========== FIN RESPUESTA ENRIQUECIDA ==========
  } catch (error) {
    console.error('Error en chat:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
// import ChatService from '../services/chat.service.js';
// import { MessageService } from '../services/message.service.js';
// import { TTSService } from '../services/tts.service.js';
// import { ReminderService } from '../services/reminder.service.js';
// import { UserProfileService } from '../services/userProfile.service.js';
// import { SessionModel } from '../models/session.model.js';
// import { EmergencyDetectorService } from '../services/emergencyDetector.service.js';
// import { ConfirmationDetectorService } from '../services/confirmationDetector.service.js';

// export const handleChat = async (req, res) => {
//   const startTime = Date.now();

//   try {
//     const { userQuestion, sessionId, generateAudio = false } = req.body;

//     // Validación básica
//     if (!userQuestion || typeof userQuestion !== 'string' || userQuestion.trim().length === 0) {
//       return res.status(400).json({ error: 'Consulta requerida y válida.' });
//     }

//     // ========== DETECCIÓN DE EMERGENCIAS ==========
//     // Verificar si el usuario menciona una situación de emergencia
//     const emergencyDetection = EmergencyDetectorService.detectEmergency(userQuestion);

//     if (emergencyDetection.isEmergency) {
//       // Obtener user_id para registrar el evento
//       let userId = await SessionModel.getUserIdBySessionId(sessionId);
//       if (!userId) {
//         userId = 1;
//         await SessionModel.linkUserToSession(sessionId, userId);
//       }

//       // Registrar el evento de emergencia
//       EmergencyDetectorService.recordEmergencyEvent(
//         userId,
//         emergencyDetection.severity,
//         userQuestion,
//         emergencyDetection.keywords
//       );

//       // Generar respuesta de alerta
//       const systemResponse = EmergencyDetectorService.generateEmergencyResponse(emergencyDetection.severity);

//       // Generar audio si se solicita
//       let audioUrl = null;
//       if (generateAudio) {
//         try {
//           audioUrl = await TTSService.generateSpeech(systemResponse);
//         } catch (audioError) {
//           console.error('Error generando audio:', audioError);
//         }
//       }

//       // Retornar alerta de emergencia
//       return res.json({
//         systemResponse,
//         audioUrl,
//         isEmergency: true,
//         emergencySeverity: emergencyDetection.severity,
//         emergencyKeywords: emergencyDetection.keywords,
//       });
//     }
//     // ========== FIN DETECCIÓN DE EMERGENCIAS ==========

//     // Verificar si es un recordatorio
//     const reminderResult = await ReminderService.processMessage(userQuestion, sessionId);

//     let systemResponse;
//     let audioUrl = null;

//     if (reminderResult && reminderResult.isReminder) {
//       // Es un recordatorio, usar el mensaje de confirmación
//       systemResponse = reminderResult.message;

//       // Generar audio si se solicita
//       if (generateAudio) {
//         try {
//           audioUrl = await TTSService.generateSpeech(systemResponse);
//         } catch (audioError) {
//           console.error('Error generando audio:', audioError);
//         }
//       }
//     } else {
//       // ========== NUEVA LÓGICA: CONTEXTO PERSISTENTE ==========

//       // [PASO 1] Obtener user_id desde session_id
//       // Para usuario único en hackathon, asumimos user_id = 1
//       // En producción, esto vendría del token JWT
//       let userId = await SessionModel.getUserIdBySessionId(sessionId);

//       if (!userId) {
//         // Primera conexión: vincular session_id con user_id (usuario único = 1)
//         userId = 1;
//         await SessionModel.linkUserToSession(sessionId, userId);
//         console.log(`✅ Sesión ${sessionId} vinculada a usuario ${userId}`);
//       }

//       // [PASO 2] Obtener perfil actual del usuario
//       const userProfile = await UserProfileService.getProfile(userId);
//       console.log('📋 Perfil actual del usuario:', userProfile);

//       // [PASO 3] Extraer información nueva del mensaje
//       const newInfo = await UserProfileService.extractContextFromMessage(userQuestion, userProfile);

//       // [PASO 4] Si hay información nueva, actualizar el perfil en BD
//       if (newInfo && Object.keys(newInfo).length > 0) {
//         await UserProfileService.updateProfile(userId, newInfo);
//         console.log('✅ Perfil actualizado con nueva información:', newInfo);
//       }

//       // [PASO 5] Enriquecer el prompt con el contexto del usuario
//       const enrichedPrompt = UserProfileService.enrichPromptWithContext(userQuestion, userProfile);

//       // ========== FIN DE NUEVA LÓGICA ==========

//       // No es un recordatorio, procesar normalmente con RAG
//       systemResponse = await ChatService.processQuestion(enrichedPrompt, sessionId);
//       const systemResponseTime = Date.now() - startTime;

//       // Generar audio si se solicita
//       if (generateAudio) {
//         try {
//           audioUrl = await TTSService.generateSpeech(systemResponse);
//         } catch (audioError) {
//           console.error('Error generando audio:', audioError);
//         }
//       }

//       // Guardar mensaje si hay sessionId
//       if (sessionId) {
//         try {
//           await MessageService.createMessage({
//             session_id: sessionId,
//             user_question: userQuestion.trim(),
//             system_response: systemResponse,
//             system_response_time: systemResponseTime,
//           });
//         } catch (error) {
//           console.error('Error guardando mensaje:', error);
//         }
//       }
//     }

//     res.json({
//       systemResponse,
//       audioUrl,
//       isReminder: reminderResult?.isReminder || false,
//     });
//   } catch (error) {
//     console.error('Error en chat:', error);
//     res.status(500).json({ error: 'Error interno del servidor.' });
//   }
// };

////BEFORE TO CONTEXT PERSISTENT
// import ChatService from '../services/chat.service.js';
// import { MessageService } from '../services/message.service.js';
// import { TTSService } from '../services/tts.service.js';
// //import { ttsService } from '../services/tts.service.js';
// //import { reminderService } from '../services/reminder.service.js'; // Nueva importación
// import { ReminderService } from '../services/reminder.service.js';

// export const handleChat = async (req, res) => {
//   const startTime = Date.now();

//   try {
//     const { userQuestion, sessionId, generateAudio = false } = req.body;

//     // Validación básica
//     if (!userQuestion || typeof userQuestion !== 'string' || userQuestion.trim().length === 0) {
//       return res.status(400).json({ error: 'Consulta requerida y válida.' });
//     }

//     // Verificar si es un recordatorio
//     //const reminderResult = await reminderService.processMessage(userQuestion, sessionId);

//     const reminderResult = await ReminderService.processMessage(userQuestion, sessionId);

//     let systemResponse;
//     let audioUrl = null;

//     if (reminderResult && reminderResult.isReminder) {
//       // Es un recordatorio, usar el mensaje de confirmación
//       systemResponse = reminderResult.message;

//       // Generar audio si se solicita
//       if (generateAudio) {
//         try {
//           audioUrl = await TTSService.generateSpeech(systemResponse);
//           //audioUrl = await ttsService.generateSpeech(systemResponse);
//         } catch (audioError) {
//           console.error('Error generando audio:', audioError);
//         }
//       }
//     } else {
//       // No es un recordatorio, procesar normalmente con RAG
//       systemResponse = await ChatService.processQuestion(userQuestion, sessionId);
//       const systemResponseTime = Date.now() - startTime;

//       // Generar audio si se solicita
//       if (generateAudio) {
//         try {
//           //audioUrl = await ttsService.generateSpeech(systemResponse);
//           audioUrl = await TTSService.generateSpeech(systemResponse);
//         } catch (audioError) {
//           console.error('Error generando audio:', audioError);
//         }
//       }

//       // Guardar mensaje si hay sessionId
//       if (sessionId) {
//         try {
//           await MessageService.createMessage({
//             session_id: sessionId,
//             user_question: userQuestion.trim(),
//             system_response: systemResponse,
//             system_response_time: systemResponseTime,
//           });
//         } catch (error) {
//           console.error('Error guardando mensaje:', error);
//         }
//       }
//     }

//     res.json({
//       systemResponse,
//       audioUrl,
//       isReminder: reminderResult?.isReminder || false,
//     });
//   } catch (error) {
//     console.error('Error en chat:', error);
//     res.status(500).json({ error: 'Error interno del servidor.' });
//   }
// };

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
