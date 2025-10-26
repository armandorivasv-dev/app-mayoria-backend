import { DECISION_MAKING_CONFIG } from '../config/decisionMaking.config.js';

export class EmergencyDetectorService {
  static detectEmergency(message) {
    try {
      const lowerMessage = message.toLowerCase();
      let detectedSeverity = null;
      let detectedKeywords = [];

      const { SEVERITY_KEYWORDS } = DECISION_MAKING_CONFIG;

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

      const isEmergency = detectedSeverity === 'CRITICAL' || detectedSeverity === 'HIGH';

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

  static generateEmergencyResponse(severity) {
    const { EMERGENCY_RESPONSES } = DECISION_MAKING_CONFIG;
    return EMERGENCY_RESPONSES[severity] || EMERGENCY_RESPONSES.LOW;
  }

  static _getSeverityLevel(severity) {
    const { SEVERITY_LEVEL_MAP } = DECISION_MAKING_CONFIG;
    return SEVERITY_LEVEL_MAP[severity] || 0;
  }

  static recordEmergencyEvent(userId, severity, message, keywords) {
    const event = {
      userId,
      severity,
      message,
      keywords,
      timestamp: new Date().toISOString(),
    };

    return event;
  }
}
