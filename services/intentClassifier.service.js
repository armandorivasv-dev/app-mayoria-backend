import { pipeline } from '@xenova/transformers';
import { INTENT_CLASSIFIER_CONFIG } from '../config/intentClassifier.config.js';

export class IntentClassifierService {
  static classifier = null;
  static isInitializing = false;
  static initPromise = null;
  static config = INTENT_CLASSIFIER_CONFIG;

  static async initialize() {
    if (this.classifier) return;

    if (this.isInitializing) {
      return this.initPromise;
    }

    this.isInitializing = true;

    try {
      console.log('🔄 Inicializando clasificador de intenciones...');
      this.initPromise = pipeline('text-classification', this.config.model);
      this.classifier = await this.initPromise;
      console.log('✅ Clasificador de intenciones inicializado correctamente');
    } catch (error) {
      console.error('❌ Error inicializando clasificador de intenciones:', error);
      throw error;
    } finally {
      this.isInitializing = false;
    }
  }

  static async classifyIntent(text) {
    if (!this.classifier) {
      await this.initialize();
    }

    try {
      // Normalizar texto
      const normalizedText = text.toLowerCase().trim();

      // Verificar palabras clave de recordatorio
      const hasReminderKeyword = this.config.reminderKeywords.some((keyword) => normalizedText.includes(keyword));

      // Verificar palabras clave temporales
      const hasTimeKeyword = this.config.timeKeywords.some((keyword) => normalizedText.includes(keyword));

      // Calcular puntuación base por palabras clave
      let baseScore = 0;
      if (hasReminderKeyword) baseScore += 0.4;
      if (hasTimeKeyword) baseScore += 0.3;

      // Si hay suficientes señales por palabras clave, podemos clasificarlo directamente
      if (baseScore > 0.6) {
        return {
          intent: 'reminder',
          confidence: baseScore,
          method: 'keyword',
        };
      }

      // Si no hay señales claras por palabras clave, usar el modelo
      const result = await this.classifier(normalizedText);

      // El modelo está entrenado para sentimiento, así que adaptamos:
      // POSITIVE = recordatorio, NEGATIVE = no recordatorio
      // Esto es una simplificación, idealmente entrenaríamos un modelo específico
      const modelConfidence = result[0].score;
      const isPositive = result[0].label === 'POSITIVE';

      // Combinar señales
      let finalConfidence = baseScore;
      if (isPositive) {
        finalConfidence += modelConfidence * 0.3;
      }

      // Clasificar según umbral de confianza
      const isReminder = finalConfidence >= this.config.confidenceThreshold;

      return {
        intent: isReminder ? 'reminder' : 'other',
        confidence: finalConfidence,
        method: 'hybrid',
      };
    } catch (error) {
      console.error('Error clasificando intención:', error);

      // En caso de error, usar solo las palabras clave
      const hasReminderKeyword = this.config.reminderKeywords.some((keyword) => text.toLowerCase().includes(keyword));

      return {
        intent: hasReminderKeyword ? 'reminder' : 'other',
        confidence: hasReminderKeyword ? 0.7 : 0.3,
        method: 'fallback',
      };
    }
  }
}

// import { pipeline } from '@xenova/transformers';
// import { INTENT_CLASSIFIER_CONFIG } from '../config/intentClassifier.config.js';

// class IntentClassifierService {
//   constructor() {
//     this.classifier = null;
//     this.isInitializing = false;
//     this.initPromise = null;
//     this.config = INTENT_CLASSIFIER_CONFIG;
//   }

//   async initialize() {
//     if (this.classifier) return;

//     if (this.isInitializing) {
//       return this.initPromise;
//     }

//     this.isInitializing = true;

//     try {
//       console.log('🔄 Inicializando clasificador de intenciones...');
//       this.initPromise = pipeline('text-classification', this.config.model);
//       this.classifier = await this.initPromise;
//       console.log('✅ Clasificador de intenciones inicializado correctamente');
//     } catch (error) {
//       console.error('❌ Error inicializando clasificador de intenciones:', error);
//       throw error;
//     } finally {
//       this.isInitializing = false;
//     }
//   }

//   async classifyIntent(text) {
//     if (!this.classifier) {
//       await this.initialize();
//     }

//     try {
//       // Normalizar texto
//       const normalizedText = text.toLowerCase().trim();

//       // Verificar palabras clave de recordatorio
//       const hasReminderKeyword = this.config.reminderKeywords.some((keyword) => normalizedText.includes(keyword));

//       // Verificar palabras clave temporales
//       const hasTimeKeyword = this.config.timeKeywords.some((keyword) => normalizedText.includes(keyword));

//       // Calcular puntuación base por palabras clave
//       let baseScore = 0;
//       if (hasReminderKeyword) baseScore += 0.4;
//       if (hasTimeKeyword) baseScore += 0.3;

//       // Si hay suficientes señales por palabras clave, podemos clasificarlo directamente
//       if (baseScore > 0.6) {
//         return {
//           intent: 'reminder',
//           confidence: baseScore,
//           method: 'keyword',
//         };
//       }

//       // Si no hay señales claras por palabras clave, usar el modelo
//       const result = await this.classifier(normalizedText);

//       // El modelo está entrenado para sentimiento, así que adaptamos:
//       // POSITIVE = recordatorio, NEGATIVE = no recordatorio
//       // Esto es una simplificación, idealmente entrenaríamos un modelo específico
//       const modelConfidence = result[0].score;
//       const isPositive = result[0].label === 'POSITIVE';

//       // Combinar señales
//       let finalConfidence = baseScore;
//       if (isPositive) {
//         finalConfidence += modelConfidence * 0.3;
//       }

//       // Clasificar según umbral de confianza
//       const isReminder = finalConfidence >= this.config.confidenceThreshold;

//       return {
//         intent: isReminder ? 'reminder' : 'other',
//         confidence: finalConfidence,
//         method: 'hybrid',
//       };
//     } catch (error) {
//       console.error('Error clasificando intención:', error);

//       // En caso de error, usar solo las palabras clave
//       const hasReminderKeyword = this.config.reminderKeywords.some((keyword) => text.toLowerCase().includes(keyword));

//       return {
//         intent: hasReminderKeyword ? 'reminder' : 'other',
//         confidence: hasReminderKeyword ? 0.7 : 0.3,
//         method: 'fallback',
//       };
//     }
//   }
// }

// export const intentClassifierService = new IntentClassifierService();
