import { DIET_ANALYSIS_CONFIG } from '../config/dietAnalysis.config.js';
import { DietTrackingModel } from '../models/dietTracking.model.js';
import { EntityExtractorService } from './entityExtractor.service.js';

/**
 * DietAnalysisService
 *
 * Responsabilidades:
 * 1. Analizar alimentos mencionados por el usuario
 * 2. Clasificar alimentos (FORBIDDEN, CAUTION, RECOMMENDED)
 * 3. Calcular impacto en glucosa
 * 4. Generar alertas y recomendaciones
 * 5. Guardar en BD para seguimiento
 */
export class DietAnalysisService {
  /**
   * Analizar mensaje del usuario para detectar alimentos
   * Retorna análisis completo con alertas y recomendaciones
   *
   * @param {string} userMessage - Mensaje del usuario
   * @param {number} userId - ID del usuario
   * @param {Object} userProfile - Perfil del usuario
   * @returns {Promise<Object>} - Análisis de dieta
   */
  static async analyzeDiet(userMessage, userId, userProfile = {}) {
    try {
      console.log(`\n🍽️ [DietAnalysis] Analizando mensaje: "${userMessage}"`);

      // [1] Extraer alimentos del mensaje
      const foodItems = this._extractFoodItems(userMessage);
      console.log(`📍 [DietAnalysis] Alimentos detectados:`, foodItems);

      if (foodItems.length === 0) {
        console.log(`ℹ️ [DietAnalysis] No se detectaron alimentos en el mensaje`);
        return {
          hasDietInfo: false,
          foods: [],
          alert: null,
          advice: null,
        };
      }

      // [2] Validar para diabetes (si el usuario es diabético)
      const isDiabetic = userProfile?.medical_conditions?.includes('diabetes');
      console.log(`🏥 [DietAnalysis] ¿Usuario diabético? ${isDiabetic}`);

      // [3] Analizar cada alimento
      const analysisResults = [];
      let totalGlucoseImpact = 0;
      let hasAlerts = false;
      let hasForbidden = false;

      for (const food of foodItems) {
        const analysis = this._analyzeFoodItem(food, isDiabetic);
        analysisResults.push(analysis);
        totalGlucoseImpact += analysis.glucoseImpact || 0;

        if (analysis.impact === 'FORBIDDEN') {
          hasForbidden = true;
        }
        if (analysis.severity === 'HIGH' || analysis.severity === 'CRITICAL') {
          hasAlerts = true;
        }

        // [4] Guardar en BD
        await DietTrackingModel.recordFoodItem(userId, food, analysis.impact, analysis.carbs, analysis.glucoseImpact);
      }

      // [5] Generar alertas y recomendaciones
      const { alert, advice, severity } = this._generateDietAlert(analysisResults, totalGlucoseImpact, isDiabetic);

      console.log(`✅ [DietAnalysis] Análisis completado:`, {
        foods: foodItems.length,
        totalGlucoseImpact,
        hasAlerts,
        hasForbidden,
      });

      return {
        hasDietInfo: true,
        foods: analysisResults,
        totalGlucoseImpact,
        alert,
        advice,
        severity,
        hasAlerts,
        hasForbidden,
      };
    } catch (error) {
      console.error('❌ [DietAnalysis] Error analizando dieta:', error);
      return {
        hasDietInfo: false,
        foods: [],
        alert: null,
        advice: null,
        error: error.message,
      };
    }
  }

  /**
   * Extraer alimentos del mensaje del usuario
   * Busca palabras clave en FOODS_CLASSIFICATION
   *
   * @private
   * @param {string} message - Mensaje del usuario
   * @returns {Array<string>} - Lista de alimentos detectados
   */
  static _extractFoodItems(message) {
    const lowerMessage = message.toLowerCase();
    const detectedFoods = [];

    // Buscar en FORBIDDEN
    for (const food of DIET_ANALYSIS_CONFIG.FOODS_CLASSIFICATION.FORBIDDEN) {
      if (lowerMessage.includes(food.name.toLowerCase())) {
        detectedFoods.push(food.name);
      }
    }

    // Buscar en CAUTION
    for (const food of DIET_ANALYSIS_CONFIG.FOODS_CLASSIFICATION.CAUTION) {
      if (lowerMessage.includes(food.name.toLowerCase())) {
        detectedFoods.push(food.name);
      }
    }

    // Buscar en RECOMMENDED
    for (const food of DIET_ANALYSIS_CONFIG.FOODS_CLASSIFICATION.RECOMMENDED) {
      if (lowerMessage.includes(food.name.toLowerCase())) {
        detectedFoods.push(food.name);
      }
    }

    // Eliminar duplicados
    return [...new Set(detectedFoods)];
  }

  /**
   * Analizar un alimento individual
   * Retorna impacto, carbohidratos, glucosa, etc.
   *
   * @private
   * @param {string} foodItem - Nombre del alimento
   * @param {boolean} isDiabetic - ¿Es diabético el usuario?
   * @returns {Object} - Análisis del alimento
   */
  static _analyzeFoodItem(foodItem, isDiabetic = false) {
    const lowerFood = foodItem.toLowerCase();

    // Buscar en clasificación
    let impact = 'CAUTION'; // default
    let reason = '';
    let alternatives = [];

    for (const food of DIET_ANALYSIS_CONFIG.FOODS_CLASSIFICATION.FORBIDDEN) {
      if (food.name.toLowerCase() === lowerFood) {
        impact = 'FORBIDDEN';
        reason = food.reason;
        alternatives = food.alternatives || [];
        break;
      }
    }

    if (impact === 'CAUTION') {
      for (const food of DIET_ANALYSIS_CONFIG.FOODS_CLASSIFICATION.CAUTION) {
        if (food.name.toLowerCase() === lowerFood) {
          impact = 'CAUTION';
          reason = food.reason;
          alternatives = food.alternatives || [];
          break;
        }
      }
    }

    if (impact === 'CAUTION') {
      for (const food of DIET_ANALYSIS_CONFIG.FOODS_CLASSIFICATION.RECOMMENDED) {
        if (food.name.toLowerCase() === lowerFood) {
          impact = 'RECOMMENDED';
          reason = food.reason;
          break;
        }
      }
    }

    // Obtener datos nutricionales
    const nutrition = DIET_ANALYSIS_CONFIG.NUTRITION_DATA[lowerFood] || {
      carbs: 0,
      sugar: 0,
      protein: 0,
      fat: 0,
    };

    // Calcular impacto en glucosa
    let glucoseImpact = 0;
    let conversionFactor = DIET_ANALYSIS_CONFIG.GLUCOSE_CONVERSION_FACTORS.COMPLEX_CARBS;

    if (impact === 'FORBIDDEN') {
      conversionFactor = DIET_ANALYSIS_CONFIG.GLUCOSE_CONVERSION_FACTORS.SIMPLE_CARBS;
    } else if (impact === 'RECOMMENDED') {
      conversionFactor = DIET_ANALYSIS_CONFIG.GLUCOSE_CONVERSION_FACTORS.HIGH_FIBER;
    }

    glucoseImpact = Math.round(nutrition.carbs * conversionFactor);

    // Determinar severidad
    let severity = 'LOW';
    if (impact === 'FORBIDDEN' && isDiabetic) {
      severity = glucoseImpact > DIET_ANALYSIS_CONFIG.THRESHOLDS.GLUCOSE_ALERT ? 'HIGH' : 'MEDIUM';
    } else if (impact === 'CAUTION' && isDiabetic) {
      severity = glucoseImpact > DIET_ANALYSIS_CONFIG.THRESHOLDS.GLUCOSE_ALERT ? 'MEDIUM' : 'LOW';
    } else if (impact === 'RECOMMENDED') {
      severity = 'POSITIVE';
    }

    return {
      item: foodItem,
      impact,
      reason,
      alternatives,
      carbs: nutrition.carbs,
      sugar: nutrition.sugar,
      protein: nutrition.protein,
      fat: nutrition.fat,
      glucoseImpact,
      severity,
    };
  }

  /**
   * Generar alertas y recomendaciones basadas en análisis
   *
   * @private
   * @param {Array} analysisResults - Resultados del análisis
   * @param {number} totalGlucoseImpact - Impacto total en glucosa
   * @param {boolean} isDiabetic - ¿Es diabético?
   * @returns {Object} - Alert, advice, severity
   */
  static _generateDietAlert(analysisResults, totalGlucoseImpact, isDiabetic) {
    let alert = null;
    let advice = null;
    let severity = 'LOW';

    // Contar por impacto
    const forbiddenCount = analysisResults.filter((a) => a.impact === 'FORBIDDEN').length;
    const cautionCount = analysisResults.filter((a) => a.impact === 'CAUTION').length;
    const recommendedCount = analysisResults.filter((a) => a.impact === 'RECOMMENDED').length;

    // Si solo hay recomendados
    if (forbiddenCount === 0 && cautionCount === 0 && recommendedCount > 0) {
      alert = '✅ Excelente elección';
      advice = 'Estos alimentos son muy recomendados para tu diabetes. Continúa así.';
      severity = 'POSITIVE';
      return { alert, advice, severity };
    }

    // Si hay prohibidos
    if (forbiddenCount > 0) {
      severity = isDiabetic ? 'HIGH' : 'MEDIUM';
      const forbiddenItems = analysisResults
        .filter((a) => a.impact === 'FORBIDDEN')
        .map((a) => a.item)
        .join(', ');

      alert = `⚠️⚠️ ${forbiddenItems} ${forbiddenCount > 1 ? 'están' : 'está'} prohibido para diabetes`;
      advice = `Te recomendamos evitar ${forbiddenItems}. `;

      // Agregar alternativas
      const alternatives = analysisResults
        .filter((a) => a.impact === 'FORBIDDEN' && a.alternatives.length > 0)
        .map((a) => `${a.item} → ${a.alternatives[0]}`)
        .join(', ');

      if (alternatives) {
        advice += `Alternativas: ${alternatives}. `;
      }

      advice += `Impacto estimado: +${totalGlucoseImpact} mg/dL. Mide tu glucosa en 2 horas.`;

      return { alert, advice, severity };
    }

    // Si hay alimentos de cuidado
    if (cautionCount > 0) {
      severity = 'MEDIUM';
      const cautionItems = analysisResults
        .filter((a) => a.impact === 'CAUTION')
        .map((a) => a.item)
        .join(', ');

      alert = `⚠️ ${cautionItems} requiere moderación`;
      advice = `${cautionItems} ${
        cautionCount > 1 ? 'tienen' : 'tiene'
      } azúcar o grasas. Puedes consumirlo ocasionalmente. `;
      advice += `Impacto estimado: +${totalGlucoseImpact} mg/dL.`;

      return { alert, advice, severity };
    }

    return { alert, advice, severity };
  }

  /**
   * Obtener resumen de dieta del usuario
   *
   * @param {number} userId - ID del usuario
   * @returns {Promise<Object>} - Resumen de dieta
   */
  static async getDietSummary(userId) {
    try {
      const summary = await DietTrackingModel.getDietSummary(userId);
      const frequentFoods = await DietTrackingModel.detectFrequentFoods(userId);
      const forbiddenFoods = await DietTrackingModel.getForbiddenFoods(userId);
      const recommendedFoods = await DietTrackingModel.getRecommendedFoods(userId);

      return {
        summary,
        frequentFoods,
        forbiddenFoods,
        recommendedFoods,
      };
    } catch (error) {
      console.error('❌ [DietAnalysis] Error obteniendo resumen:', error);
      return {
        summary: {},
        frequentFoods: [],
        forbiddenFoods: [],
        recommendedFoods: [],
      };
    }
  }
}
