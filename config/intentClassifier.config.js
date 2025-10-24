export const INTENT_CLASSIFIER_CONFIG = {
  // Modelo para clasificación de intenciones
  model: 'Xenova/distilbert-base-uncased-finetuned-sst-2-english',

  // Umbral de confianza para clasificar como recordatorio
  // Valores más altos = más precisión pero menos cobertura
  confidenceThreshold: 0.75,

  // ========== KEYWORDS CENTRALIZADAS ==========
  // Estas keywords son usadas por:
  // - IntentClassifierService: para clasificar si es recordatorio
  // - EntityExtractorService: para extraer título del recordatorio
  // NO DUPLICAR EN OTROS ARCHIVOS
  // ==========================================

  // Palabras clave para aumentar la confianza en la detección
  reminderKeywords: [
    'recuérdame',
    'recuerdame',
    'recordar',
    'recordarme',
    'no olvidar',
    'alarma',
    'avísame',
    'avisame',
    'alerta',
    'notifícame',
    'notificame',
    'recordatorio',
  ],

  // Palabras clave temporales para mejorar la detección
  timeKeywords: [
    'hoy',
    'mañana',
    'pasado mañana',
    'próximo',
    'proximo',
    'lunes',
    'martes',
    'miércoles',
    'miercoles',
    'jueves',
    'viernes',
    'sábado',
    'sabado',
    'domingo',
    'minuto',
    'minutos',
    'hora',
    'horas',
    'día',
    'dia',
    'días',
    'dias',
    'semana',
    'semanas',
    'mes',
    'meses',
    'año',
    'años',
    'anos',
  ],
};
