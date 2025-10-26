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
      this.initPromise = pipeline('text-classification', this.config.model);
      this.classifier = await this.initPromise;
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
      const normalizedText = text.toLowerCase().trim();

      const hasReminderKeyword = this.config.reminderKeywords.some((keyword) => normalizedText.includes(keyword));

      const hasTimeKeyword = this.config.timeKeywords.some((keyword) => normalizedText.includes(keyword));

      let baseScore = 0;
      if (hasReminderKeyword) baseScore += 0.4;
      if (hasTimeKeyword) baseScore += 0.3;

      if (baseScore > 0.6) {
        return {
          intent: 'reminder',
          confidence: baseScore,
          method: 'keyword',
        };
      }

      const result = await this.classifier(normalizedText);

      const modelConfidence = result[0].score;
      const isPositive = result[0].label === 'POSITIVE';

      let finalConfidence = baseScore;
      if (isPositive) {
        finalConfidence += modelConfidence * 0.3;
      }
      const isReminder = finalConfidence >= this.config.confidenceThreshold;

      return {
        intent: isReminder ? 'reminder' : 'other',
        confidence: finalConfidence,
        method: 'hybrid',
      };
    } catch (error) {
      console.error('Error clasificando intención:', error);

      const hasReminderKeyword = this.config.reminderKeywords.some((keyword) => text.toLowerCase().includes(keyword));

      return {
        intent: hasReminderKeyword ? 'reminder' : 'other',
        confidence: hasReminderKeyword ? 0.7 : 0.3,
        method: 'fallback',
      };
    }
  }
}
