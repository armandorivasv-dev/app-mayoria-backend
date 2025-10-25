/**
 * DecisionMaking Configuration
 *
 * Centraliza todas las palabras clave y configuraciones
 * para el agente de toma de decisiones
 */

export const DECISION_MAKING_CONFIG = {
  // ========== PALABRAS CLAVE DE SÍNTOMAS ==========
  SYMPTOMS_KEYWORDS: [
    'dolor',
    'duele',
    'cansancio',
    'cansada',
    'mareo',
    'vértigo',
    'náusea',
    'vómito',
    'fiebre',
    'tos',
    'resfriado',
    'gripe',
    'hormigueo',
    'entumecimiento',
    'debilidad',
    'fatiga',
    'ansiedad',
    'pánico',
    'depresión',
    'insomnio',
    'sangrado',
    'herida',
    'inflamación',
    'hinchazón',
    'palpitaciones',
    'dificultad para respirar',
    'asfixia',
    'ahogo',
  ],

  // ========== PALABRAS CLAVE POR SEVERIDAD ==========
  // ⭐ FUENTE CENTRALIZADA DE PALABRAS CLAVE POR SEVERIDAD
  // Usada por: EmergencyDetectorService, DecisionMakingAgent
  SEVERITY_KEYWORDS: {
    CRITICAL: [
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
    HIGH: [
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
    MEDIUM: [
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
    LOW: ['me siento mal', 'no me siento bien', 'cansancio', 'fatiga', 'dolor leve', 'malestar'],
  },

  // ========== CONFIGURACIÓN DE MONITOREO ==========
  MONITORING: {
    // Frecuencia mínima para considerar un síntoma como "patrón"
    MIN_FREQUENCY_FOR_PATTERN: 3,

    // Ventana de tiempo para detectar patrones (en horas)
    PATTERN_DETECTION_WINDOW_HOURS: 24,

    // Días para considerar síntomas recientes
    RECENT_SYMPTOMS_DAYS: 7,

    // Edad considerada "adulto mayor"
    ELDERLY_AGE_THRESHOLD: 70,
  },

  // ========== CONFIGURACIÓN DE SEVERIDAD ==========
  SEVERITY_LEVELS: {
    CRITICAL: {
      level: 4,
      label: 'Crítico',
      action: 'ESCALATE_EMERGENCY',
      priority: 'CRITICAL',
    },
    HIGH: {
      level: 3,
      label: 'Alto',
      action: 'ALERT',
      priority: 'HIGH',
    },
    MEDIUM: {
      level: 2,
      label: 'Medio',
      action: 'RESPOND_WITH_INFO',
      priority: 'NORMAL',
    },
    LOW: {
      level: 1,
      label: 'Bajo',
      action: 'RESPOND_WITH_INFO',
      priority: 'NORMAL',
    },
  },

  // ========== FACTORES DE RIESGO ==========
  RISK_FACTORS: {
    // Si el usuario es adulto mayor + tiene condiciones médicas
    ELDERLY_WITH_CONDITIONS: {
      multiplier: 1.5, // Aumenta severidad en 1.5x
      description: 'Adulto mayor con condiciones médicas',
    },

    // Si tiene diabetes
    DIABETES: {
      keywords: ['diabetes', 'glucosa', 'insulina'],
      riskMultiplier: 1.3,
      description: 'Usuario con diabetes',
    },

    // Si tiene hipertensión
    HYPERTENSION: {
      keywords: ['hipertensión', 'presión alta', 'tensión alta'],
      riskMultiplier: 1.3,
      description: 'Usuario con hipertensión',
    },

    // Si tiene problemas cardíacos
    CARDIAC: {
      keywords: ['corazón', 'cardíaco', 'infarto', 'paro cardíaco'],
      riskMultiplier: 1.5,
      description: 'Usuario con problemas cardíacos',
    },
  },

  // ========== MENSAJES PREDEFINIDOS ==========
  MESSAGES: {
    ALERT_HIGH: (symptoms) =>
      `⚠️ Detectamos síntomas importantes: ${symptoms.join(', ')}. Te recomendamos contactar a un profesional médico.`,

    ALERT_MEDIUM: (symptoms) =>
      `Entiendo que reportas: ${symptoms.join(', ')}. Aquí hay información que podría ayudarte.`,

    PATTERN_DETECTED: (symptom, frequency) =>
      `🔔 Notamos que reportas "${symptom}" frecuentemente (${frequency} veces en 24 horas). ¿Cómo te sientes ahora?`,

    MONITORING_ACTIVE: (symptom) => `Estamos monitoreando tu síntoma de ${symptom}. Por favor, cuéntame si empeora.`,

    RECOMMEND_DOCTOR: (condition) => `Basado en tu ${condition}, te recomendamos consultar con tu médico sobre esto.`,
  },

  // ========== CONFIGURACIÓN DE RAG ==========
  RAG: {
    // Número mínimo de resultados relevantes del RAG
    MIN_RELEVANT_RESULTS: 2,

    // Threshold de similitud para considerar un resultado relevante
    SIMILARITY_THRESHOLD: 0.6,

    // Número máximo de resultados a retornar
    MAX_RESULTS: 5,
  },

  // ========== CONFIGURACIÓN DE HEALTH METRICS ==========
  HEALTH_METRICS: {
    // Días para limpiar síntomas antiguos
    CLEANUP_DAYS_OLD: 30,

    // Frecuencia mínima para mantener un síntoma en limpieza
    CLEANUP_MIN_FREQUENCY: 2,

    // Límite máximo de síntomas por usuario
    MAX_SYMPTOMS_PER_USER: 100,
  },

  // ========== RESPUESTAS DE EMERGENCIA ==========
  EMERGENCY_RESPONSES: {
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
  },

  // ========== MAPA DE NIVELES DE SEVERIDAD ==========
  SEVERITY_LEVEL_MAP: {
    CRITICAL: 4,
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1,
  },
};
