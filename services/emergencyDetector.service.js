/**
 * EmergencyDetectorService
 *
 * Responsabilidades:
 * 1. Detectar palabras clave de emergencia en mensajes del usuario
 * 2. Clasificar el nivel de severidad (bajo, medio, alto, crítico)
 * 3. Generar respuestas de alerta apropiadas
 * 4. Registrar eventos de emergencia
 *
 * ⭐ NOTA: Usa SEVERITY_KEYWORDS centralizado en decisionMaking.config.js
 * ⭐ NOTA: Usa EMERGENCY_RESPONSES centralizado en decisionMaking.config.js
 * ⭐ NOTA: Usa SEVERITY_LEVEL_MAP centralizado en decisionMaking.config.js
 */

import { DECISION_MAKING_CONFIG } from '../config/decisionMaking.config.js';

export class EmergencyDetectorService {
  /**
   * Detectar emergencia en el mensaje del usuario
   * Usa SEVERITY_KEYWORDS centralizado del config
   *
   * @param {string} message - Mensaje del usuario
   * @returns {Object} - { isEmergency, severity, keywords, message }
   */
  static detectEmergency(message) {
    try {
      const lowerMessage = message.toLowerCase();
      let detectedSeverity = null;
      let detectedKeywords = [];

      // ⭐ Usar SEVERITY_KEYWORDS centralizado del config
      const { SEVERITY_KEYWORDS } = DECISION_MAKING_CONFIG;

      // Iterar sobre cada nivel de severidad
      for (const [level, keywords] of Object.entries(SEVERITY_KEYWORDS)) {
        for (const keyword of keywords) {
          if (lowerMessage.includes(keyword)) {
            detectedKeywords.push(keyword);
            // Mantener la severidad más alta detectada
            if (!detectedSeverity || this._getSeverityLevel(level) > this._getSeverityLevel(detectedSeverity)) {
              detectedSeverity = level;
            }
          }
        }
      }

      // ⭐ CORRECCIÓN: Solo CRITICAL y HIGH son emergencias reales
      // LOW y MEDIUM se procesan en DecisionMakingAgent
      const isEmergency = detectedSeverity === 'CRITICAL' || detectedSeverity === 'HIGH';

      if (isEmergency) {
        console.log(`🚨 EMERGENCIA DETECTADA - Severidad: ${detectedSeverity}`);
        console.log(`   Palabras clave: ${detectedKeywords.join(', ')}`);
      } else if (detectedSeverity) {
        console.log(`⚠️ Síntoma detectado (NO emergencia) - Severidad: ${detectedSeverity}`);
        console.log(`   Palabras clave: ${detectedKeywords.join(', ')}`);
      }

      return {
        isEmergency,
        severity: detectedSeverity,
        keywords: [...new Set(detectedKeywords)],
        message,
      };
    } catch (error) {
      console.error('Error detectando emergencia:', error);
      return {
        isEmergency: false,
        severity: null,
        keywords: [],
        message,
      };
    }
  }

  /**
   * Generar respuesta de emergencia basada en severidad
   * Usa EMERGENCY_RESPONSES centralizado del config
   *
   * @param {string} severity - Nivel de severidad (CRITICAL, HIGH, MEDIUM, LOW)
   * @returns {string} - Respuesta formateada
   */
  static generateEmergencyResponse(severity) {
    // ⭐ Usar EMERGENCY_RESPONSES centralizado del config
    const { EMERGENCY_RESPONSES } = DECISION_MAKING_CONFIG;
    return EMERGENCY_RESPONSES[severity] || EMERGENCY_RESPONSES.LOW;
  }

  /**
   * Obtener nivel numérico de severidad para comparaciones
   * Usa SEVERITY_LEVEL_MAP centralizado del config
   *
   * @private
   * @param {string} severity - Nivel de severidad
   * @returns {number} - Número de severidad (4=CRITICAL, 3=HIGH, 2=MEDIUM, 1=LOW)
   */
  static _getSeverityLevel(severity) {
    // ⭐ Usar SEVERITY_LEVEL_MAP centralizado del config
    const { SEVERITY_LEVEL_MAP } = DECISION_MAKING_CONFIG;
    return SEVERITY_LEVEL_MAP[severity] || 0;
  }

  /**
   * Registrar evento de emergencia
   *
   * @param {number} userId - ID del usuario
   * @param {string} severity - Nivel de severidad
   * @param {string} message - Mensaje original
   * @param {Array} keywords - Palabras clave detectadas
   * @returns {Object} - Evento registrado
   */
  static recordEmergencyEvent(userId, severity, message, keywords) {
    const event = {
      userId,
      severity,
      message,
      keywords,
      timestamp: new Date().toISOString(),
    };

    console.log(`📋 Evento de emergencia registrado:`, event);
    return event;
  }
}
