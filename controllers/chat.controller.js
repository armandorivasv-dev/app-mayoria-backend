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
import { DietAnalysisService } from '../services/dietAnalysis.service.js';

export const handleChat = async (req, res) => {
  const startTime = Date.now();

  try {
    const { userQuestion, sessionId, generateAudio = false } = req.body;

    if (!userQuestion || typeof userQuestion !== 'string' || userQuestion.trim().length === 0) {
      return res.status(400).json({ error: 'Consulta requerida y válida.' });
    }

    let userProfile = {};
    let userId = null;

    try {
      userId = await SessionModel.getUserIdBySessionId(sessionId);
      if (!userId) {
        userId = 1;
        await SessionModel.linkUserToSession(sessionId, userId);
      }
    } catch (error) {
      console.error('❌ [chat.controller] Error obteniendo userId:', error);
      userId = 1; // Fallback a usuario 1
    }

    // PASO 1: Solo retornar inmediatamente para CRITICAL

    const emergencyDetection = EmergencyDetectorService.detectEmergency(userQuestion);

    if (emergencyDetection.severity === 'CRITICAL') {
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

      // ⭐ DESACTIVADO PARA AHORRAR CREDITOS ELEVENLABS ---NO TOCAR ESTE CODIGO---
      if (generateAudio) {
        try {
          audioUrl = await TTSService.generateSpeech(systemResponse);
        } catch (audioError) {
          console.error('Error generando audio:', audioError);
        }
      }

      return res.json({
        systemResponse,
        audioUrl,
        isEmergency: true,
        emergencySeverity: emergencyDetection.severity,
        emergencyKeywords: emergencyDetection.keywords,
      });
    }

    const reminderResult = await ReminderService.processMessage(userQuestion, sessionId);

    let systemResponse;
    let audioUrl = null;
    let agentAlert = null;
    let agentResult = null;
    let healthMonitoring = null;

    if (reminderResult && reminderResult.isReminder) {
      // Es un recordatorio, usar el mensaje de confirmación
      systemResponse = reminderResult.message;

      // Generar audio si se solicita
      // ⭐ DESACTIVADO PARA AHORRAR CREDITOS ELEVENLABS ---NO TOCAR ESTE CODIGO---
      if (generateAudio) {
        try {
          audioUrl = await TTSService.generateSpeech(systemResponse);
        } catch (audioError) {
          console.error('Error generando audio:', audioError);
        }
      }
    } else {
      // [PASO 2] Obtener perfil actual del usuario
      userProfile = await UserProfileService.getProfile(userId);

      // [PASO 3] NUEVA LÓGICA: DETECCIÓN DE CONFIRMACIÓN
      const confirmationResult = await ConfirmationDetectorService.processMessage(userQuestion, sessionId);

      // Usar el mensaje enriquecido si es confirmación/negación
      let processedQuestion = confirmationResult.enrichedMessage;

      // [PASO 4] Extraer información nueva del mensaje
      const newInfo = await UserProfileService.extractContextFromMessage(processedQuestion, userProfile);

      // [PASO 5] Si hay información nueva, actualizar el perfil en BD
      if (newInfo && Object.keys(newInfo).length > 0) {
        try {
          const updatedProfile = await UserProfileService.updateProfile(userId, newInfo);

          Object.assign(userProfile, updatedProfile);
        } catch (error) {
          console.error('❌ Error actualizando perfil:', error);
        }
      } else {
        console.log('⚠️ No hay información nueva para guardar');
      }

      // [PASO 6] Enriquecer el prompt con el contexto del usuario
      const enrichedPrompt = UserProfileService.enrichPromptWithContext(processedQuestion, userProfile);

      systemResponse = await ChatService.processQuestion(enrichedPrompt, sessionId);
      const systemResponseTime = Date.now() - startTime;

      // GUARDAR MENSAJE ANTES DE PROCESAR CON AGENTES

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

      // [PASO 1] Procesar respuesta del usuario con el agente de decisiones
      console.log('\n⭐ [chat.controller] Iniciando DecisionMakingAgent...');
      agentResult = await DecisionMakingAgentService.processUserResponse(userQuestion, userId, userProfile);

      console.log('✅ [chat.controller] Resultado del agente:', agentResult);

      // [PASO 2] Si el agente detectó HIGH/CRITICAL, mostrar alerta pero SIN botones 911
      if (agentResult.isEmergency) {
        console.log('⚠️ [chat.controller] Síntoma importante (HIGH) detectado por agente');
        // Generar audio si se solicita

        // ⭐ DESACTIVADO PARA AHORRAR CREDITOS ELEVENLABS ---NO TOCAR ESTE CODIGO---
        if (generateAudio) {
          try {
            audioUrl = await TTSService.generateSpeech(systemResponse);
          } catch (audioError) {
            console.error('Error generando audio:', audioError);
          }
        }

        return res.json({
          systemResponse,
          audioUrl,
          isEmergency: false,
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
        healthMonitoring = await HealthMonitoringAgentService.monitorUserHealth(
          userId,
          sessionId,
          agentResult.analysis.symptoms // ← Pasar síntomas actuales
        );

        if (healthMonitoring.monitored && healthMonitoring.alert.hasAlert) {
          agentAlert = healthMonitoring.alert;
          console.log('⚠️ [chat.controller] Alerta de monitoreo generada:', agentAlert);
        }
      }

      // ⭐ DESACTIVADO PARA AHORRAR CREDITOS ELEVENLABS ---NO TOCAR ESTE CODIGO---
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
      // ⭐ Contexto médico personalizado (disponible siempre)
      medicalContext: '',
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

        // Agregar contexto medico personalizado
        if (userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
          response.medicalContext = `Basado en tu ${userProfile.medical_conditions[0]}, esto podria ser importante.`;
        }

        const patterns = {
          frequentSymptoms: agentResult.executionResult.frequentSymptoms || [],
        };

        response.recommendations = await HealthMonitoringAgentService.getPersonalizedRecommendations(
          patterns,
          userProfile
        );
      }
    }

    try {
      const dietAnalysis = await DietAnalysisService.analyzeDiet(userQuestion, userId, userProfile);

      if (dietAnalysis.hasDietInfo) {
        // Agregar análisis de dieta a la respuesta
        response.dietAnalysis = {
          hasDietInfo: true,
          foods: dietAnalysis.foods,
          totalGlucoseImpact: dietAnalysis.totalGlucoseImpact,
          alert: dietAnalysis.alert,
          advice: dietAnalysis.advice,
          severity: dietAnalysis.severity,
          hasAlerts: dietAnalysis.hasAlerts,
          hasForbidden: dietAnalysis.hasForbidden,
        };
      }
    } catch (dietError) {
      console.error('❌ [chat.controller] Error en análisis de dieta:', dietError);
      // No interrumpir el flujo si falla análisis de dieta
    }

    return res.json(response);
  } catch (error) {
    console.error('Error en chat:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
