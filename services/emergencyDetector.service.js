/**
 * EmergencyDetectorService
 *
 * Responsabilidades:
 * 1. Detectar palabras clave de emergencia en mensajes del usuario
 * 2. Clasificar el nivel de severidad (bajo, medio, alto, crítico)
 * 3. Generar respuestas de alerta apropiadas
 * 4. Registrar eventos de emergencia
 */

export class EmergencyDetectorService {
  // Palabras clave por nivel de severidad
  static EMERGENCY_KEYWORDS = {
    CRITICAL: {
      keywords: [
        'pecho',
        'infarto',
        'ataque cardíaco',
        'no puedo respirar',
        'asfixia',
        'ahogo',
        'pérdida de conciencia',
        'desmayo',
        'convulsión',
        'sangrado abundante',
        'hemorragia',
        'envenenamiento',
        'sobredosis',
      ],
      severity: 'CRITICAL',
    },
    HIGH: {
      keywords: [
        'caída',
        'fractura',
        'golpe fuerte',
        'herida profunda',
        'sangrado',
        'fiebre muy alta',
        'dolor intenso',
        'quemadura',
        'reacción alérgica',
        'anafilaxia',
      ],
      severity: 'HIGH',
    },
    MEDIUM: {
      keywords: [
        'mareo',
        'vértigo',
        'náusea',
        'vómito',
        'dolor fuerte',
        'fiebre',
        'dificultad para respirar',
        'palpitaciones',
        'ansiedad severa',
        'pánico',
      ],
      severity: 'MEDIUM',
    },
    LOW: {
      keywords: ['me siento mal', 'no me siento bien', 'cansancio', 'fatiga', 'dolor leve', 'malestar'],
      severity: 'LOW',
    },
  };

  static detectEmergency(message) {
    try {
      const lowerMessage = message.toLowerCase();
      let detectedSeverity = null;
      let detectedKeywords = [];

      for (const [level, config] of Object.entries(this.EMERGENCY_KEYWORDS)) {
        for (const keyword of config.keywords) {
          if (lowerMessage.includes(keyword)) {
            detectedKeywords.push(keyword);
            if (
              !detectedSeverity ||
              this._getSeverityLevel(config.severity) > this._getSeverityLevel(detectedSeverity)
            ) {
              detectedSeverity = config.severity;
            }
          }
        }
      }

      const isEmergency = detectedSeverity !== null;

      if (isEmergency) {
        console.log(`🚨 EMERGENCIA DETECTADA - Severidad: ${detectedSeverity}`);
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

  static generateEmergencyResponse(severity) {
    const responses = {
      CRITICAL: `🚨 ¡ALERTA CRÍTICA! ¡Esto es una emergencia!

⚠️ LLAMA INMEDIATAMENTE AL 911 (o al número de emergencias de tu país)

📞 Si no puedes hablar, intenta:
- Presionar botones del teléfono
- Usar mensajes de texto
- Pedir ayuda a alguien cerca

🏥 Describe tu situación al operador de emergencias.
No cuelgues hasta que te indiquen que lo hagas.`,

      HIGH: `⚠️ ¡ALERTA IMPORTANTE!

Esta situación requiere atención médica urgente.

📞 LLAMA AL 911 o acude a la sala de emergencias más cercana.

🚗 Si no puedes conducir:
- Llama a una ambulancia
- Pide ayuda a un familiar o vecino
- No esperes, busca ayuda médica YA

💊 Mientras esperas:
- Mantente en un lugar seguro
- Avisa a alguien de tu situación`,

      MEDIUM: `⚠️ ALERTA DE SALUD

Tu situación requiere atención médica.

📞 Te recomiendo:
- Llamar a tu médico
- Ir a una clínica u hospital
- Si empeora, llama al 911

💡 Mientras tanto:
- Descansa en un lugar cómodo
- Bebe agua si es posible
- Evita actividades extenuantes`,

      LOW: `ℹ️ INFORMACIÓN DE SALUD

Te recomiendo:
- Descansar adecuadamente
- Mantenerte hidratado
- Si los síntomas persisten, consulta a un médico`,
    };

    return responses[severity] || responses.LOW;
  }

  static _getSeverityLevel(severity) {
    const levels = {
      CRITICAL: 4,
      HIGH: 3,
      MEDIUM: 2,
      LOW: 1,
    };
    return levels[severity] || 0;
  }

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
