import { EntityExtractorService } from './entityExtractor.service.js';
import { EmergencyDetectorService } from './emergencyDetector.service.js';
import { HealthMetricsModel } from '../models/healthMetrics.model.js';
import { DECISION_MAKING_CONFIG } from '../config/decisionMaking.config.js';
import ChatService from './chat.service.js';

/**
 * DecisionMakingAgentService
 *
 * Responsabilidades:
 * 1. Analizar la respuesta del usuario
 * 2. Extraer síntomas y contexto
 * 3. Buscar información relevante en RAG
 * 4. Evaluar severidad
 * 5. Decidir qué acción tomar
 * 6. Ejecutar la acción decidida
 *
 * Flujo:
 * Usuario: "Me duelen los pies y siento hormigueo"
 *    ↓
 * analyzeUserResponse() → Extrae síntomas
 *    ↓
 * queryRAGForContext() → Busca en knowledge.json
 *    ↓
 * evaluateSeverity() → Determina si es grave
 *    ↓
 * decideAction() → Decide qué hacer
 *    ↓
 * executeAction() → Ejecuta la acción
 */
export class DecisionMakingAgentService {
  /**
   * Analizar la respuesta del usuario y extraer síntomas
   *
   * @param {string} userMessage - Mensaje del usuario
   * @param {Object} userProfile - Perfil del usuario
   * @returns {Promise<Object>} - Análisis con síntomas extraídos
   */
  static async analyzeUserResponse(userMessage, userProfile = {}) {
    try {
      console.log('🔍 [DecisionMakingAgent] Analizando respuesta del usuario...');

      // [1] Extraer entidades (síntomas, fechas, etc.)
      const extractedEntities = await EntityExtractorService.extractEntities(userMessage);
      console.log('📊 Entidades extraídas:', extractedEntities);

      // [2] Detectar síntomas específicos usando keywords del config
      const symptoms = this._extractSymptoms(userMessage);
      console.log('💩 Síntomas detectados:', symptoms);

      // ⭐ CORRECCIÓN: NO llamar a EmergencyDetectorService aquí
      // Ya se ejecutó en chat.controller.js línea 25
      // Solo usar SEVERITY_KEYWORDS para evaluar severidad
      // isEmergency se determina en evaluateSeverity() basado en SEVERITY_KEYWORDS

      return {
        originalMessage: userMessage,
        symptoms,
        extractedEntities,
        isEmergency: false, // Se determinará en evaluateSeverity()
        emergencySeverity: null,
        emergencyKeywords: [],
        userProfile,
      };
    } catch (error) {
      console.error('Error analizando respuesta del usuario:', error);
      return {
        originalMessage: userMessage,
        symptoms: [],
        extractedEntities: {},
        isEmergency: false,
        emergencySeverity: null,
        emergencyKeywords: [],
        userProfile,
      };
    }
  }

  /**
   * Buscar contexto médico en la base de conocimientos (RAG)
   *
   * @param {Array} symptoms - Lista de síntomas
   * @param {Object} userProfile - Perfil del usuario
   * @returns {Promise<Object>} - Información relevante del RAG
   */
  static async queryRAGForContext(symptoms, userProfile = {}) {
    try {
      console.log('🔎 [DecisionMakingAgent] Buscando contexto en RAG...');

      // El RAG ya se consulta en ChatService.processQuestion()
      // Este método es un placeholder para futuras mejoras
      // Por ahora, retornamos vacío
      const ragResults = {};

      console.log('📚 Resultados del RAG:', ragResults);
      return ragResults;
    } catch (error) {
      console.error('Error buscando contexto en RAG:', error);
      return {};
    }
  }

  /**
   * Evaluar la severidad de los síntomas
   *
   * @param {Array} symptoms - Lista de síntomas
   * @param {Object} ragResults - Resultados del RAG
   * @param {Object} userProfile - Perfil del usuario
   * @returns {Promise<Object>} - Evaluación de severidad
   */
  static async evaluateSeverity(symptoms, ragResults = {}, userProfile = {}) {
    try {
      console.log('⚖️ [DecisionMakingAgent] Evaluando severidad...');

      const { SEVERITY_KEYWORDS, MONITORING } = DECISION_MAKING_CONFIG;

      let maxSeverity = 'LOW';
      const symptomsLower = symptoms.map((s) => s.toLowerCase());

      // [1] Evaluar severidad basada en palabras clave del config
      for (const symptom of symptomsLower) {
        // Verificar CRITICAL
        if (SEVERITY_KEYWORDS.CRITICAL.some((kw) => symptom.includes(kw))) {
          maxSeverity = 'CRITICAL';
          break;
        }
        // Verificar HIGH
        if (SEVERITY_KEYWORDS.HIGH.some((kw) => symptom.includes(kw))) {
          if (maxSeverity !== 'CRITICAL') maxSeverity = 'HIGH';
        }
        // Verificar MEDIUM
        if (SEVERITY_KEYWORDS.MEDIUM.some((kw) => symptom.includes(kw))) {
          if (maxSeverity === 'LOW') maxSeverity = 'MEDIUM';
        }
      }

      // [2] Aumentar severidad si el usuario es adulto mayor con condiciones médicas
      if (
        userProfile.age &&
        userProfile.age > MONITORING.ELDERLY_AGE_THRESHOLD &&
        userProfile.medical_conditions?.length > 0
      ) {
        if (maxSeverity === 'MEDIUM') maxSeverity = 'HIGH';
        if (maxSeverity === 'LOW') maxSeverity = 'MEDIUM';
        console.log(`⬆️ Severidad aumentada por edad (${userProfile.age}) + condiciones médicas`);
      }

      // [3] Aplicar factores de riesgo específicos
      const riskFactors = this._evaluateRiskFactors(userProfile);
      if (riskFactors.length > 0) {
        console.log('⚠️ Factores de riesgo detectados:', riskFactors);
      }

      console.log(`📊 Severidad evaluada: ${maxSeverity}`);

      return {
        severity: maxSeverity,
        symptoms,
        riskFactors,
        reasoning: `Severidad: ${maxSeverity}. Síntomas: ${symptoms.join(', ')}`,
      };
    } catch (error) {
      console.error('Error evaluando severidad:', error);
      return {
        severity: 'LOW',
        symptoms,
        riskFactors: [],
        reasoning: 'Error en evaluación',
      };
    }
  }

  /**
   * Decidir qué acción tomar basado en el análisis
   *
   * @param {Object} analysis - Resultado de analyzeUserResponse()
   * @param {Object} severityEvaluation - Resultado de evaluateSeverity()
   * @param {Object} ragResults - Resultados del RAG
   * @returns {Promise<Object>} - Decisión y acción a ejecutar
   */
  static async decideAction(analysis, severityEvaluation, ragResults = {}) {
    try {
      console.log('🤖 [DecisionMakingAgent] Tomando decisión...');

      const { severity } = severityEvaluation;
      const { symptoms, isEmergency, emergencySeverity } = analysis;
      const { SEVERITY_LEVELS } = DECISION_MAKING_CONFIG;

      let action = {
        type: 'RESPOND_WITH_INFO',
        priority: 'NORMAL',
        message: '',
        shouldRecordSymptom: true,
        shouldTriggerMonitoring: false,
        ragInfo: ragResults,
      };

      // [1] Si es emergencia, escalar
      if (isEmergency) {
        action.type = 'ESCALATE_EMERGENCY';
        action.priority = 'CRITICAL';
        action.severity = emergencySeverity;
        console.log('🚨 Acción decidida: ESCALATE_EMERGENCY');
        return action;
      }

      // [2] Si es severidad alta, alertar
      if (severity === 'HIGH' || severity === 'CRITICAL') {
        action.type = SEVERITY_LEVELS.HIGH.action;
        action.priority = SEVERITY_LEVELS.HIGH.priority;
        action.message = DECISION_MAKING_CONFIG.MESSAGES.ALERT_HIGH(symptoms);
        action.shouldTriggerMonitoring = true;
        console.log('⚠️ Acción decidida: ALERT');
        return action;
      }

      // [3] Si es severidad media, responder con info + sugerencia
      if (severity === 'MEDIUM') {
        action.type = SEVERITY_LEVELS.MEDIUM.action;
        action.priority = SEVERITY_LEVELS.MEDIUM.priority;
        action.message = DECISION_MAKING_CONFIG.MESSAGES.ALERT_MEDIUM(symptoms);
        action.shouldTriggerMonitoring = true;
        console.log('ℹ️ Acción decidida: RESPOND_WITH_INFO (MEDIUM)');
        return action;
      }

      // [4] Si es severidad baja, responder normalmente
      action.type = SEVERITY_LEVELS.LOW.action;
      action.priority = SEVERITY_LEVELS.LOW.priority;
      action.message = `Gracias por compartir. Aquí hay información relevante.`;
      console.log('✅ Acción decidida: RESPOND_WITH_INFO (LOW)');
      return action;
    } catch (error) {
      console.error('Error decidiendo acción:', error);
      return {
        type: 'RESPOND_WITH_INFO',
        priority: 'NORMAL',
        message: '',
        shouldRecordSymptom: true,
        shouldTriggerMonitoring: false,
        ragInfo: {},
      };
    }
  }

  /**
   * Ejecutar la acción decidida
   *
   * @param {Object} decision - Decisión del agente
   * @param {number} userId - ID del usuario
   * @param {Object} analysis - Análisis original
   * @returns {Promise<Object>} - Resultado de la ejecución
   */
  static async executeAction(decision, userId, analysis) {
    try {
      console.log('⚡ [DecisionMakingAgent] Ejecutando acción:', decision.type);

      const result = {
        actionType: decision.type,
        priority: decision.priority,
        executed: false,
        message: '',
      };

      // [1] Registrar síntomas en BD
      if (decision.shouldRecordSymptom && analysis.symptoms.length > 0) {
        for (const symptom of analysis.symptoms) {
          try {
            await HealthMetricsModel.recordSymptom(userId, symptom, decision.priority);
          } catch (error) {
            console.error(`Error registrando síntoma "${symptom}":`, error);
          }
        }
        console.log('✅ Síntomas registrados en BD');
      }

      // [2] Detectar patrones si es necesario
      if (decision.shouldTriggerMonitoring) {
        const { MONITORING } = DECISION_MAKING_CONFIG;
        const frequentSymptoms = await HealthMetricsModel.detectFrequentSymptoms(
          userId,
          MONITORING.MIN_FREQUENCY_FOR_PATTERN
        );

        if (frequentSymptoms.length > 0) {
          result.frequentSymptoms = frequentSymptoms;

          // ⭐ CORRECCIÓN: Construir mensaje que incluya síntomas frecuentes + síntoma actual
          const frequentSymptomNames = frequentSymptoms.map((s) => s.symptom).join(', ');
          const currentSymptoms = analysis.symptoms.join(', ');

          // Si el síntoma actual NO está en los frecuentes, agregarlo al mensaje
          const isCurrentSymptomFrequent = frequentSymptoms.some((fs) =>
            analysis.symptoms.some((cs) => cs.toLowerCase().includes(fs.symptom.toLowerCase()))
          );

          if (isCurrentSymptomFrequent) {
            // El síntoma actual ya está en los frecuentes
            result.message = `🔔 Detectamos un patrón: ${frequentSymptomNames} reportado múltiples veces.`;
          } else {
            // El síntoma actual es NUEVO, mostrar ambos
            result.message = `🔔 Detectamos: ${currentSymptoms} (síntoma actual) + patrón histórico: ${frequentSymptomNames}.`;
          }

          console.log('🔔 Patrón detectado:', frequentSymptoms);
          console.log('🔔 Síntoma actual:', currentSymptoms);
          console.log('🔔 Mensaje generado:', result.message);
        }
      }

      result.executed = true;
      return result;
    } catch (error) {
      console.error('Error ejecutando acción:', error);
      return {
        actionType: decision.type,
        priority: decision.priority,
        executed: false,
        message: 'Error ejecutando acción',
      };
    }
  }

  /**
   * Método principal: Procesar respuesta del usuario de forma completa
   *
   * @param {string} userMessage - Mensaje del usuario
   * @param {number} userId - ID del usuario
   * @param {Object} userProfile - Perfil del usuario
   * @returns {Promise<Object>} - Resultado completo del procesamiento
   */
  static async processUserResponse(userMessage, userId, userProfile = {}) {
    try {
      console.log('\n🎯 [DecisionMakingAgent] Iniciando procesamiento...');

      // [1] Analizar respuesta
      const analysis = await this.analyzeUserResponse(userMessage, userProfile);

      // [2] Si es emergencia, retornar inmediatamente
      if (analysis.isEmergency) {
        console.log('🚨 Emergencia detectada, retornando inmediatamente');
        return {
          isEmergency: true,
          severity: analysis.emergencySeverity,
          keywords: analysis.emergencyKeywords,
          analysis,
        };
      }

      // [3] Buscar contexto en RAG
      const ragResults = await this.queryRAGForContext(analysis.symptoms, userProfile);

      // [4] Evaluar severidad
      const severityEvaluation = await this.evaluateSeverity(analysis.symptoms, ragResults, userProfile);

      // [5] Decidir acción
      const decision = await this.decideAction(analysis, severityEvaluation, ragResults);

      // [6] Ejecutar acción
      const executionResult = await this.executeAction(decision, userId, analysis);

      console.log('✅ [DecisionMakingAgent] Procesamiento completado\n');

      return {
        isEmergency: false,
        analysis,
        severityEvaluation,
        decision,
        executionResult,
      };
    } catch (error) {
      console.error('Error en procesamiento completo:', error);
      return {
        isEmergency: false,
        error: error.message,
      };
    }
  }

  /**
   * Método auxiliar: Extraer síntomas del mensaje usando keywords del config
   * @private
   */
  static _extractSymptoms(message) {
    const { SYMPTOMS_KEYWORDS } = DECISION_MAKING_CONFIG;
    const symptoms = [];
    const lowerMessage = message.toLowerCase();

    for (const keyword of SYMPTOMS_KEYWORDS) {
      if (lowerMessage.includes(keyword)) {
        symptoms.push(keyword);
      }
    }

    return [...new Set(symptoms)]; // Eliminar duplicados
  }

  /**
   * Método auxiliar: Evaluar factores de riesgo del usuario
   * @private
   */
  static _evaluateRiskFactors(userProfile = {}) {
    const { RISK_FACTORS } = DECISION_MAKING_CONFIG;
    const detectedFactors = [];

    // Verificar diabetes
    if (
      userProfile.medical_conditions?.some((c) =>
        RISK_FACTORS.DIABETES.keywords.some((kw) => c.toLowerCase().includes(kw))
      )
    ) {
      detectedFactors.push({
        factor: 'DIABETES',
        multiplier: RISK_FACTORS.DIABETES.riskMultiplier,
        description: RISK_FACTORS.DIABETES.description,
      });
    }

    // Verificar hipertensión
    if (
      userProfile.medical_conditions?.some((c) =>
        RISK_FACTORS.HYPERTENSION.keywords.some((kw) => c.toLowerCase().includes(kw))
      )
    ) {
      detectedFactors.push({
        factor: 'HYPERTENSION',
        multiplier: RISK_FACTORS.HYPERTENSION.riskMultiplier,
        description: RISK_FACTORS.HYPERTENSION.description,
      });
    }

    // Verificar problemas cardíacos
    if (
      userProfile.medical_conditions?.some((c) =>
        RISK_FACTORS.CARDIAC.keywords.some((kw) => c.toLowerCase().includes(kw))
      )
    ) {
      detectedFactors.push({
        factor: 'CARDIAC',
        multiplier: RISK_FACTORS.CARDIAC.riskMultiplier,
        description: RISK_FACTORS.CARDIAC.description,
      });
    }

    // Verificar adulto mayor con condiciones
    if (
      userProfile.age &&
      userProfile.age > DECISION_MAKING_CONFIG.MONITORING.ELDERLY_AGE_THRESHOLD &&
      userProfile.medical_conditions?.length > 0
    ) {
      detectedFactors.push({
        factor: 'ELDERLY_WITH_CONDITIONS',
        multiplier: RISK_FACTORS.ELDERLY_WITH_CONDITIONS.multiplier,
        description: RISK_FACTORS.ELDERLY_WITH_CONDITIONS.description,
      });
    }

    return detectedFactors;
  }
}
