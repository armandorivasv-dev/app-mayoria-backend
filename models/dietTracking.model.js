import { executeQuery } from '../config/database.js';

/**
 * DietTrackingModel
 *
 * Responsabilidades:
 * 1. Guardar alimentos consumidos por el usuario
 * 2. Obtener historial de alimentos
 * 3. Detectar patrones de consumo
 * 4. Actualizar frecuencia de alimentos
 */
export class DietTrackingModel {
  /**
   * Registrar un alimento nuevo o actualizar si ya existe
   *
   * @param {number} userId - ID del usuario
   * @param {string} foodItem - Alimento consumido (ej: "pizza", "brócoli")
   * @param {string} impact - Impact (FORBIDDEN, CAUTION, RECOMMENDED)
   * @param {number} carbsEstimate - Carbohydrates estimated (grams)
   * @param {number} glucoseImpactEstimate - Glucose impact estimated (mg/dL)
   * @returns {Promise<Object>} - Registro creado o actualizado
   */
  static async recordFoodItem(userId, foodItem, impact = 'CAUTION', carbsEstimate = 0, glucoseImpactEstimate = 0) {
    try {
      const normalizedFood = foodItem.toLowerCase().trim();

      // Verificar si el alimento ya existe para este usuario
      const existingQuery = `
        SELECT * FROM diet_tracking 
        WHERE user_id = $1 AND LOWER(food_item) = $2
        LIMIT 1
      `;
      const existing = await executeQuery(existingQuery, [userId, normalizedFood]);

      if (existing && existing.length > 0) {
        // Actualizar: incrementar frecuencia y actualizar last_consumed
        const updateQuery = `
          UPDATE diet_tracking
          SET 
            frequency = frequency + 1,
            last_consumed = NOW(),
            updated_at = NOW()
          WHERE user_id = $1 AND LOWER(food_item) = $2
          RETURNING *
        `;
        const result = await executeQuery(updateQuery, [userId, normalizedFood]);
        console.log(`✅ [DietTracking] Alimento actualizado: ${normalizedFood} (frecuencia: ${result[0].frequency})`);
        return result[0];
      } else {
        // Crear nuevo registro
        const insertQuery = `
          INSERT INTO diet_tracking (user_id, food_item, impact, carbs_estimate, glucose_impact_estimate, frequency, last_consumed)
          VALUES ($1, $2, $3, $4, $5, 1, NOW())
          RETURNING *
        `;
        const result = await executeQuery(insertQuery, [
          userId,
          normalizedFood,
          impact,
          carbsEstimate,
          glucoseImpactEstimate,
        ]);
        console.log(`✅ [DietTracking] Alimento registrado: ${normalizedFood} (impacto: ${impact})`);
        return result[0];
      }
    } catch (error) {
      console.error('❌ [DietTracking] Error registrando alimento:', error);
      throw new Error('No se pudo registrar el alimento');
    }
  }

  /**
   * Obtener historial de alimentos de un usuario
   *
   * @param {number} userId - ID del usuario
   * @param {number} limit - Número máximo de registros (default: 20)
   * @returns {Promise<Array>} - Lista de alimentos ordenados por fecha
   */
  static async getFoodHistory(userId, limit = 20) {
    try {
      const query = `
        SELECT 
          id,
          user_id,
          food_item,
          impact,
          carbs_estimate,
          glucose_impact_estimate,
          frequency,
          last_consumed,
          created_at,
          updated_at
        FROM diet_tracking
        WHERE user_id = $1
        ORDER BY last_consumed DESC
        LIMIT $2
      `;
      const results = await executeQuery(query, [userId, limit]);
      return results || [];
    } catch (error) {
      console.error('❌ [DietTracking] Error obteniendo historial:', error);
      return [];
    }
  }

  /**
   * Detectar alimentos frecuentes (patrón)
   * Un alimento es "frecuente" si se reportó 3+ veces
   *
   * @param {number} userId - ID del usuario
   * @param {number} minFrequency - Frecuencia mínima (default: 3)
   * @returns {Promise<Array>} - Lista de alimentos frecuentes
   */
  static async detectFrequentFoods(userId, minFrequency = 3) {
    try {
      const query = `
        SELECT 
          food_item,
          impact,
          frequency,
          carbs_estimate,
          glucose_impact_estimate,
          last_consumed,
          EXTRACT(DAY FROM (NOW() - last_consumed)) as days_ago
        FROM diet_tracking
        WHERE user_id = $1 
          AND frequency >= $2
        ORDER BY frequency DESC, last_consumed DESC
      `;
      const results = await executeQuery(query, [userId, minFrequency]);

      if (results && results.length > 0) {
        console.log(`⚠️ [DietTracking] Patrones detectados para usuario ${userId}:`, results);
      }

      return results || [];
    } catch (error) {
      console.error('❌ [DietTracking] Error detectando patrones:', error);
      return [];
    }
  }

  /**
   * Obtener alimentos prohibidos consumidos por el usuario
   *
   * @param {number} userId - ID del usuario
   * @returns {Promise<Array>} - Lista de alimentos prohibidos
   */
  static async getForbiddenFoods(userId) {
    try {
      const query = `
        SELECT 
          food_item,
          frequency,
          impact,
          glucose_impact_estimate,
          last_consumed
        FROM diet_tracking
        WHERE user_id = $1 
          AND impact = 'FORBIDDEN'
        ORDER BY frequency DESC, last_consumed DESC
      `;
      const results = await executeQuery(query, [userId]);
      return results || [];
    } catch (error) {
      console.error('❌ [DietTracking] Error obteniendo alimentos prohibidos:', error);
      return [];
    }
  }

  /**
   * Obtener alimentos recomendados consumidos por el usuario
   *
   * @param {number} userId - ID del usuario
   * @returns {Promise<Array>} - Lista de alimentos recomendados
   */
  static async getRecommendedFoods(userId) {
    try {
      const query = `
        SELECT 
          food_item,
          frequency,
          impact,
          last_consumed
        FROM diet_tracking
        WHERE user_id = $1 
          AND impact = 'RECOMMENDED'
        ORDER BY frequency DESC, last_consumed DESC
      `;
      const results = await executeQuery(query, [userId]);
      return results || [];
    } catch (error) {
      console.error('❌ [DietTracking] Error obteniendo alimentos recomendados:', error);
      return [];
    }
  }

  /**
   * Obtener resumen de dieta del usuario
   *
   * @param {number} userId - ID del usuario
   * @returns {Promise<Object>} - Resumen con estadísticas
   */
  static async getDietSummary(userId) {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_foods,
          COUNT(DISTINCT food_item) as unique_foods,
          COUNT(CASE WHEN impact = 'FORBIDDEN' THEN 1 END) as forbidden_count,
          COUNT(CASE WHEN impact = 'CAUTION' THEN 1 END) as caution_count,
          COUNT(CASE WHEN impact = 'RECOMMENDED' THEN 1 END) as recommended_count,
          SUM(CASE WHEN impact = 'FORBIDDEN' THEN glucose_impact_estimate ELSE 0 END) as total_forbidden_impact,
          MAX(frequency) as max_frequency,
          AVG(frequency) as avg_frequency,
          MAX(last_consumed) as last_food_date
        FROM diet_tracking
        WHERE user_id = $1
      `;
      const result = await executeQuery(query, [userId]);
      return result[0] || {};
    } catch (error) {
      console.error('❌ [DietTracking] Error obteniendo resumen de dieta:', error);
      return {};
    }
  }

  /**
   * Limpiar alimentos antiguos (más de 30 días)
   *
   * @param {number} daysOld - Número de días (default: 30)
   * @returns {Promise<number>} - Número de registros eliminados
   */
  static async cleanOldFoods(daysOld = 30) {
    try {
      const query = `
        DELETE FROM diet_tracking
        WHERE last_consumed < NOW() - INTERVAL '${daysOld} days'
        AND frequency < 2
      `;
      const result = await executeQuery(query);
      console.log(`🧹 [DietTracking] Alimentos antiguos eliminados`);
      return result.rowCount || 0;
    } catch (error) {
      console.error('❌ [DietTracking] Error limpiando alimentos antiguos:', error);
      return 0;
    }
  }

  /**
   * Contar total de registros de alimentos
   * @returns {Promise<Object>} - Objeto con count
   */
  static async countAllFoods() {
    try {
      const query = 'SELECT COUNT(*) FROM diet_tracking';
      const result = await executeQuery(query);
      return result[0] ?? { count: 0 };
    } catch (error) {
      console.error('❌ [DietTracking] Error contando alimentos:', error);
      return { count: 0 };
    }
  }

  /**
   * Obtener últimos 5 alimentos registrados
   * @returns {Promise<Array>} - Lista de últimos alimentos
   */
  static async getRecent5Foods() {
    try {
      const query = `
        SELECT 
          id,
          user_id,
          food_item,
          impact,
          carbs_estimate,
          glucose_impact_estimate,
          frequency,
          last_consumed,
          created_at
        FROM diet_tracking 
        ORDER BY created_at DESC 
        LIMIT 5
      `;
      const result = await executeQuery(query);
      return result ?? [];
    } catch (error) {
      console.error('❌ [DietTracking] Error obteniendo últimos alimentos:', error);
      return [];
    }
  }
}
