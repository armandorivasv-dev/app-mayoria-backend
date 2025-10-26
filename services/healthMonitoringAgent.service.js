import { MessageModel } from '../models/message.model.js';
import { HealthMetricsModel } from '../models/healthMetrics.model.js';
import { UserProfileService } from './userProfile.service.js';
import { DECISION_MAKING_CONFIG } from '../config/decisionMaking.config.js';

export class HealthMonitoringAgentService {
  static async analyzeConversationHistory(userId, limit = 10) {
    try {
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

  static async detectPatterns(conversationHistory, userProfile = {}) {
    try {
      const { SYMPTOMS_KEYWORDS, MONITORING } = DECISION_MAKING_CONFIG;
      const patterns = {
        symptoms: {},
        frequentSymptoms: [],
        riskPatterns: [],
        recommendations: [],
      };

      for (const conversation of conversationHistory) {
        const userQuestion = conversation.user_question?.toLowerCase() || '';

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

  static async generateProactiveAlert(patterns, userProfile = {}, currentSymptoms = []) {
    try {
      const alert = {
        hasAlert: false,
        severity: 'LOW',
        message: '',
        recommendations: [],
        actionType: 'NONE',
      };

      // Si no hay síntomas frecuentes, no generar alerta
      if (patterns.frequentSymptoms.length === 0) {
        return alert;
      }

      // [1] Priorizar síntoma ACTUAL sobre síntomas históricos
      let symptomName = '';
      let frequency = 0;

      if (currentSymptoms.length > 0) {
        symptomName = currentSymptoms[0];
        // Buscar si este síntoma está en los frecuentes para obtener su frecuencia
        const matchingFrequent = patterns.frequentSymptoms.find(
          (fs) => fs.symptom.toLowerCase() === symptomName.toLowerCase()
        );
        frequency = matchingFrequent ? matchingFrequent.frequency : 1;
      } else {
        const topSymptom = patterns.frequentSymptoms[0];
        symptomName = topSymptom.symptom;
        frequency = topSymptom.frequency;
      }

      alert.hasAlert = true;

      alert.message = `🔔 Notamos que reportas "${symptomName}" frecuentemente (${frequency} veces). `;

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

      if (patterns.riskPatterns.length > 0) {
        alert.severity = 'HIGH';
        alert.actionType = 'ALERT_DOCTOR';
        alert.message = `⚠️ Detectamos un patrón de riesgo: ${symptomName} reportado ${frequency} veces en el historial. `;
        alert.message += `Te recomendamos contactar a tu médico urgentemente.`;
      }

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

  static async monitorUserHealth(userId, sessionId = null, currentSymptoms = []) {
    try {
      const userProfile = await UserProfileService.getProfile(userId);

      const conversationHistory = await this.analyzeConversationHistory(userId, 10);

      if (conversationHistory.length === 0) {
        return {
          userId,
          monitored: false,
          reason: 'No hay historial de conversaciones',
        };
      }

      const patterns = await this.detectPatterns(conversationHistory, userProfile);

      const alert = await this.generateProactiveAlert(patterns, userProfile, currentSymptoms);

      const healthSummary = await HealthMetricsModel.getHealthSummary(userId);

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

  static async getPersonalizedRecommendations(patterns = {}, userProfile = {}) {
    try {
      const recommendations = [];

      const hasFrequentSymptoms = patterns.frequentSymptoms && patterns.frequentSymptoms.length > 0;

      if (hasFrequentSymptoms) {
        const topSymptom = patterns.frequentSymptoms[0].symptom;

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

      return recommendations;
    } catch (error) {
      console.error('Error generando recomendaciones:', error);
      return [];
    }
  }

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

      return recommendations;
    } catch (error) {
      console.error('Error generando recomendaciones consolidadas:', error);
      return [];
    }
  }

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
