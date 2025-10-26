import { MessageModel } from '../models/message.model.js';
import { HealthMetricsModel } from '../models/healthMetrics.model.js';
import { UserProfileService } from './userProfile.service.js';
import { DECISION_MAKING_CONFIG } from '../config/decisionMaking.config.js';

/**
 * HealthMonitoringAgentService
 *
 * Responsabilidades:
 * 1. Analizar el historial de conversaciones del usuario
 * 2. Detectar patrones de síntomas
 * 3. Generar alertas proactivas cuando detecta patrones
 * 4. Sugerir acciones basadas en patrones detectados
 *
 * Ejemplo de flujo:
 * Usuario reporta "cansancio" en conversación 1
 * Usuario reporta "cansancio" en conversación 2
 * Usuario reporta "cansancio" en conversación 3
 *    ↓
 * Agente detecta: Patrón de cansancio (3 veces en 24 horas)
 *    ↓
 * Agente genera alerta: "Notamos que reportas cansancio frecuente.
 *                        En diabetes, esto puede indicar glucosa descontrolada.
 *                        ¿Mediste tu glucosa hoy?"
 */
export class HealthMonitoringAgentService {
  /**
   * Analizar el historial de conversaciones del usuario
   *
   * @param {number} userId - ID del usuario
   * @param {number} limit - Número de conversaciones a analizar (default: 10)
   * @returns {Promise<Array>} - Historial de conversaciones
   */
  static async analyzeConversationHistory(userId, limit = 10) {
    try {
      console.log(`📖 [HealthMonitoringAgent] Analizando historial del usuario ${userId}...`);

      // Obtener últimas conversaciones del usuario
      const conversationHistory = await MessageModel.findByUserId(userId, limit);

      if (!conversationHistory || conversationHistory.length === 0) {
        console.log('⚠️ No hay historial de conversaciones');
        return [];
      }

      console.log(`📊 Analizando ${conversationHistory.length} conversaciones recientes`);

      return conversationHistory;
    } catch (error) {
      console.error('Error analizando historial de conversaciones:', error);
      return [];
    }
  }

  /**
   * Detectar patrones en el historial de conversaciones
   *
   * @param {Array} conversationHistory - Historial de conversaciones
   * @param {Object} userProfile - Perfil del usuario
   * @returns {Promise<Object>} - Patrones detectados
   */
  static async detectPatterns(conversationHistory, userProfile = {}) {
    try {
      console.log('🔍 [HealthMonitoringAgent] Detectando patrones...');

      const { SYMPTOMS_KEYWORDS, MONITORING } = DECISION_MAKING_CONFIG;
      const patterns = {
        symptoms: {},
        frequentSymptoms: [],
        riskPatterns: [],
        recommendations: [],
      };

      // [1] Extraer síntomas SOLO del user_question (no de system_response)
      // ⭐ CORRECCIÓN: Evitar falsos positivos al analizar respuestas del sistema
      for (const conversation of conversationHistory) {
        const userQuestion = conversation.user_question?.toLowerCase() || '';

        // Buscar síntomas SOLO en lo que el usuario preguntó
        for (const symptom of SYMPTOMS_KEYWORDS) {
          if (userQuestion.includes(symptom)) {
            if (!patterns.symptoms[symptom]) {
              patterns.symptoms[symptom] = {
                count: 0,
                lastMentioned: conversation.created_at,
                occurrences: [],
              };
            }
            patterns.symptoms[symptom].count += 1;
            patterns.symptoms[symptom].lastMentioned = conversation.created_at;
            patterns.symptoms[symptom].occurrences.push({
              date: conversation.created_at,
              context: userQuestion.substring(0, 100),
            });
          }
        }
      }

      // [2] Identificar síntomas frecuentes (3+ veces en historial)
      // ⭐ NOTA: MIN_FREQUENCY_FOR_PATTERN = 3 (configurado en decisionMaking.config.js)
      for (const [symptom, data] of Object.entries(patterns.symptoms)) {
        if (data.count >= MONITORING.MIN_FREQUENCY_FOR_PATTERN) {
          patterns.frequentSymptoms.push({
            symptom,
            frequency: data.count,
            lastMentioned: data.lastMentioned,
            occurrences: data.occurrences,
          });
          console.log(`  ✅ Patrón detectado: "${symptom}" (${data.count} veces)`);
        }
      }

      // [3] Detectar patrones de riesgo basados en condiciones médicas
      if (userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
        patterns.riskPatterns = this._evaluateRiskPatterns(patterns.frequentSymptoms, userProfile);
      }

      console.log('✅ Patrones detectados:', {
        totalSymptoms: Object.keys(patterns.symptoms).length,
        frequentSymptoms: patterns.frequentSymptoms.length,
        riskPatterns: patterns.riskPatterns.length,
      });

      return patterns;
    } catch (error) {
      console.error('Error detectando patrones:', error);
      return {
        symptoms: {},
        frequentSymptoms: [],
        riskPatterns: [],
        recommendations: [],
      };
    }
  }

  // ⭐ ELIMINADO: generateConsolidatedHealthAlert - No se usa en frontend
  // Se mantiene generateProactiveAlert que SÍ se usa

  /**
   * Generar alerta proactiva basada en patrones detectados
   *
   * @param {Object} patterns - Patrones detectados
   * @param {Object} userProfile - Perfil del usuario
   * @param {Array} currentSymptoms - Síntomas actuales reportados por el usuario (NUEVO)
   * @returns {Promise<Object>} - Alerta generada
   */
  static async generateProactiveAlert(patterns, userProfile = {}, currentSymptoms = []) {
    try {
      console.log('🔔 [HealthMonitoringAgent] Generando alerta proactiva...');
      console.log('🔔 [DEBUG] currentSymptoms recibidos:', currentSymptoms);
      console.log('🔔 [DEBUG] patterns.frequentSymptoms:', patterns.frequentSymptoms);

      const alert = {
        hasAlert: false,
        severity: 'LOW',
        message: '',
        recommendations: [],
        actionType: 'NONE',
      };

      // Si no hay síntomas frecuentes, no generar alerta
      if (patterns.frequentSymptoms.length === 0) {
        console.log('ℹ️ No hay síntomas frecuentes para alertar (se necesitan 3+ menciones)');
        return alert;
      }

      // [1] Priorizar síntoma ACTUAL sobre síntomas históricos
      let symptomName = '';
      let frequency = 0;
      
      // ⭐ CORRECCIÓN: Si hay síntoma actual, usarlo primero
      if (currentSymptoms.length > 0) {
        symptomName = currentSymptoms[0];
        // Buscar si este síntoma está en los frecuentes para obtener su frecuencia
        const matchingFrequent = patterns.frequentSymptoms.find(fs =>
          fs.symptom.toLowerCase() === symptomName.toLowerCase()
        );
        frequency = matchingFrequent ? matchingFrequent.frequency : 1;
        console.log(`🔔 Usando síntoma ACTUAL: "${symptomName}" (frecuencia: ${frequency})`);
        console.log(`🔔 [DEBUG] matchingFrequent:`, matchingFrequent);
      } else {
        // Si no hay síntoma actual, usar el más frecuente del historial
        const topSymptom = patterns.frequentSymptoms[0];
        symptomName = topSymptom.symptom;
        frequency = topSymptom.frequency;
        console.log(`🔔 Usando síntoma HISTÓRICO: "${symptomName}" (frecuencia: ${frequency})`);
      }

      // [2] Construir mensaje de alerta
      alert.hasAlert = true;
      // ⭐ NOTA: Mostrar síntoma actual si existe, sino síntoma histórico
      alert.message = `🔔 Notamos que reportas "${symptomName}" frecuentemente (${frequency} veces). `;

      // [3] Agregar contexto basado en condiciones médicas
      if (userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
        const condition = userProfile.medical_conditions[0];
        alert.message += `Basado en tu ${condition}, esto podría ser importante. `;
        alert.recommendations.push(
          `Considera medir tus niveles de glucosa si tienes diabetes`,
          `Consulta con tu médico sobre este síntoma persistente`
        );
        alert.severity = 'MEDIUM';
        alert.actionType = 'RECOMMEND_DOCTOR';
      } else {
        alert.message += `¿Cómo te sientes ahora? `;
        alert.recommendations.push(`Descansa adecuadamente`, `Mantente hidratado`);
        alert.severity = 'LOW';
        alert.actionType = 'MONITOR';
      }

      // [4] Si hay patrones de riesgo, aumentar severidad
      if (patterns.riskPatterns.length > 0) {
        alert.severity = 'HIGH';
        alert.actionType = 'ALERT_DOCTOR';
        alert.message = `⚠️ Detectamos un patrón de riesgo: ${symptomName} reportado ${frequency} veces en el historial. `;
        alert.message += `Te recomendamos contactar a tu médico urgentemente.`;
      }

      console.log('✅ Alerta generada:', alert);
      return alert;
    } catch (error) {
      console.error('Error generando alerta proactiva:', error);
      return {
        hasAlert: false,
        severity: 'LOW',
        message: '',
        recommendations: [],
        actionType: 'NONE',
      };
    }
  }

  /**
   * Método principal: Monitorear salud del usuario y generar alertas
   *
   * @param {number} userId - ID del usuario
   * @param {number} sessionId - ID de la sesión (opcional)
   * @returns {Promise<Object>} - Resultado del monitoreo
   */
  static async monitorUserHealth(userId, sessionId = null, currentSymptoms = []) {
    try {
      console.log(`\n🏥 [HealthMonitoringAgent] Iniciando monitoreo de salud para usuario ${userId}...`);

      // [1] Obtener perfil del usuario
      const userProfile = await UserProfileService.getProfile(userId);
      console.log('👤 Perfil del usuario:', userProfile);

      // [2] Analizar historial de conversaciones
      const conversationHistory = await this.analyzeConversationHistory(userId, 10);

      if (conversationHistory.length === 0) {
        console.log('⚠️ No hay historial para monitorear');
        return {
          userId,
          monitored: false,
          reason: 'No hay historial de conversaciones',
        };
      }

      // [3] Detectar patrones
      const patterns = await this.detectPatterns(conversationHistory, userProfile);

      // [4] Generar alerta si hay patrones
      const alert = await this.generateProactiveAlert(patterns, userProfile, currentSymptoms);

      // [5] Obtener métricas de salud
      const healthSummary = await HealthMetricsModel.getHealthSummary(userId);

      console.log('✅ [HealthMonitoringAgent] Monitoreo completado\n');

      return {
        userId,
        monitored: true,
        patterns,
        alert,
        healthSummary,
        sessionId,
      };
    } catch (error) {
      console.error('Error en monitoreo de salud:', error);
      return {
        userId,
        monitored: false,
        error: error.message,
      };
    }
  }

  /**
   * Obtener recomendaciones personalizadas basadas en síntomas recientes y condiciones médicas
   *
   * @param {Object} patterns - Patrones detectados (puede estar vacío)
   * @param {Object} userProfile - Perfil del usuario
   * @returns {Array} - Lista de recomendaciones
   */
  static async getPersonalizedRecommendations(patterns = {}, userProfile = {}) {
    try {
      console.log('💡 [HealthMonitoringAgent] Generando recomendaciones personalizadas...');
      console.log('💡 [HealthMonitoringAgent] patterns:', patterns);
      console.log('💡 [HealthMonitoringAgent] userProfile:', userProfile);

      const recommendations = [];

      // ⭐ CORRECCIÓN: Si patterns está vacío o no tiene frequentSymptoms,
      // usar recomendaciones basadas SOLO en condiciones médicas
      const hasFrequentSymptoms = patterns.frequentSymptoms && patterns.frequentSymptoms.length > 0;

      // [1] Recomendaciones basadas en síntomas frecuentes (si existen)
      if (hasFrequentSymptoms) {
        const topSymptom = patterns.frequentSymptoms[0].symptom;
        console.log('💡 [HealthMonitoringAgent] Síntoma más frecuente:', topSymptom);

        if (topSymptom.includes('cansancio') || topSymptom.includes('fatiga')) {
          recommendations.push(
            '🛏️ Asegúrate de dormir 7-8 horas diarias',
            '💧 Bebe al menos 2 litros de agua al día',
            '🏃 Realiza actividad física ligera (caminar 30 min)'
          );
        }

        if (topSymptom.includes('dolor')) {
          recommendations.push(
            '🧘 Practica técnicas de relajación',
            '🌡️ Aplica calor o frío según sea necesario',
            '💊 Consulta con tu médico si persiste'
          );
        }

        if (topSymptom.includes('mareo') || topSymptom.includes('vértigo')) {
          recommendations.push(
            '🪑 Siéntate o acuéstate si sientes mareo',
            '🌬️ Respira profundamente y lentamente',
            '⚠️ Evita cambios bruscos de posición'
          );
        }

        if (topSymptom.includes('hormigueo') || topSymptom.includes('neuropatía')) {
          recommendations.push(
            '🧘 Practica técnicas de relajación',
            '🏃 Realiza ejercicios suaves regularmente',
            '📞 Contacta a tu médico para evaluación'
          );
        }
      }

      // [2] Recomendaciones basadas en condiciones médicas (SIEMPRE se aplican)
      if (userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
        if (userProfile.medical_conditions.some((c) => c.toLowerCase().includes('diabetes'))) {
          recommendations.push(
            '🩸 Mide tu glucosa regularmente',
            '🍎 Mantén una dieta balanceada',
            '⏰ Toma tus medicamentos a tiempo'
          );
        }

        if (userProfile.medical_conditions.some((c) => c.toLowerCase().includes('hipertensión'))) {
          recommendations.push(
            '🧂 Reduce la ingesta de sal',
            '🏃 Realiza ejercicio regularmente',
            '😌 Maneja el estrés'
          );
        }
      }

      // [3] Recomendación general si no hay nada específico
      if (recommendations.length === 0) {
        recommendations.push(
          '📞 Consulta con tu médico regularmente',
          '📝 Mantén un registro de tus síntomas',
          '💪 Cuida tu salud mental y física'
        );
      }

      console.log('✅ Recomendaciones generadas:', recommendations.length);
      console.log('✅ Recomendaciones:', recommendations);
      return recommendations;
    } catch (error) {
      console.error('Error generando recomendaciones:', error);
      return [];
    }
  }

  /**
   * ⭐ NUEVO MÉTODO AUXILIAR: Generar recomendaciones consolidadas (sin duplicación)
   * Combina recomendaciones por síntoma + recomendaciones por condición médica
   * @private
   */
  static async _generateConsolidatedRecommendations(patterns, userProfile, symptomName) {
    try {
      const recommendations = [];
      const addedRecommendations = new Set(); // Para evitar duplicados

      // [1] Recomendaciones específicas por síntoma
      if (symptomName.includes('cansancio') || symptomName.includes('fatiga')) {
        recommendations.push(
          '🛏️ Asegúrate de dormir 7-8 horas diarias',
          '💧 Bebe al menos 2 litros de agua al día',
          '🏃 Realiza actividad física ligera (caminar 30 min)'
        );
        addedRecommendations.add('glucosa');
      }

      if (symptomName.includes('dolor')) {
        recommendations.push(
          '🧘 Practica técnicas de relajación',
          '🌡️ Aplica calor o frío según sea necesario',
          '💊 Consulta con tu médico si persiste'
        );
      }

      if (symptomName.includes('mareo') || symptomName.includes('vértigo')) {
        recommendations.push(
          '🪑 Siéntate o acuéstate si sientes mareo',
          '🌬️ Respira profundamente y lentamente',
          '⚠️ Evita cambios bruscos de posición'
        );
      }

      if (symptomName.includes('hormigueo') || symptomName.includes('neuropatía')) {
        recommendations.push(
          '🧘 Practica técnicas de relajación',
          '🏃 Realiza ejercicios suaves regularmente',
          '📞 Contacta a tu médico para evaluación'
        );
      }

      // [2] Recomendaciones por condición médica (SIEMPRE se aplican)
      if (userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
        if (userProfile.medical_conditions.some((c) => c.toLowerCase().includes('diabetes'))) {
          // ⭐ EVITAR DUPLICACIÓN: Solo agregar si no está ya en la lista
          if (!addedRecommendations.has('glucosa')) {
            recommendations.push('🩸 Mide tu glucosa regularmente');
            addedRecommendations.add('glucosa');
          }
          recommendations.push('🍎 Mantén una dieta balanceada', '⏰ Toma tus medicamentos a tiempo');
        }

        if (userProfile.medical_conditions.some((c) => c.toLowerCase().includes('hipertensión'))) {
          recommendations.push(
            '🧂 Reduce la ingesta de sal',
            '🏃 Realiza ejercicio regularmente',
            '😌 Maneja el estrés'
          );
        }
      }

      // [3] Recomendación general si no hay nada específico
      if (recommendations.length === 0) {
        recommendations.push(
          '📞 Consulta con tu médico regularmente',
          '📝 Mantén un registro de tus síntomas',
          '💪 Cuida tu salud mental y física'
        );
      }

      console.log('✅ Recomendaciones consolidadas generadas:', recommendations.length);
      return recommendations;
    } catch (error) {
      console.error('Error generando recomendaciones consolidadas:', error);
      return [];
    }
  }

  /**
   * Método auxiliar: Evaluar patrones de riesgo
   * @private
   */
  static _evaluateRiskPatterns(frequentSymptoms, userProfile = {}) {
    const riskPatterns = [];
    const { RISK_FACTORS } = DECISION_MAKING_CONFIG;

    for (const symptomData of frequentSymptoms) {
      const symptom = symptomData.symptom.toLowerCase();
      const frequency = symptomData.frequency;

      // Verificar si es diabetes + síntomas relacionados
      if (userProfile.medical_conditions?.some((c) => c.toLowerCase().includes('diabetes'))) {
        if (symptom.includes('cansancio') || symptom.includes('sed') || symptom.includes('hormigueo')) {
          if (frequency >= 3) {
            riskPatterns.push({
              risk: 'DIABETES_COMPLICATION',
              symptom,
              frequency,
              severity: 'HIGH',
              message: `Patrón de síntomas relacionados con diabetes detectado: ${symptom}`,
            });
          }
        }
      }

      // Verificar si es hipertensión + síntomas relacionados
      if (userProfile.medical_conditions?.some((c) => c.toLowerCase().includes('hipertensión'))) {
        if (symptom.includes('mareo') || symptom.includes('dolor de cabeza')) {
          if (frequency >= 3) {
            riskPatterns.push({
              risk: 'HYPERTENSION_COMPLICATION',
              symptom,
              frequency,
              severity: 'HIGH',
              message: `Patrón de síntomas relacionados con hipertensión detectado: ${symptom}`,
            });
          }
        }
      }

      // Verificar si es adulto mayor + síntomas graves
      if (userProfile.age && userProfile.age > DECISION_MAKING_CONFIG.MONITORING.ELDERLY_AGE_THRESHOLD) {
        if (symptom.includes('dolor') || symptom.includes('debilidad')) {
          if (frequency >= 2) {
            riskPatterns.push({
              risk: 'ELDERLY_VULNERABILITY',
              symptom,
              frequency,
              severity: 'MEDIUM',
              message: `Síntoma importante en adulto mayor: ${symptom}`,
            });
          }
        }
      }
    }

    return riskPatterns;
  }
}
