import { executeQuery } from '../config/database.js';

/**
 * HealthMetricsModel
 *
 * Responsabilidades:
 * 1. Guardar síntomas reportados por el usuario
 * 2. Obtener historial de síntomas
 * 3. Detectar patrones (síntomas repetidos)
 * 4. Actualizar frecuencia de síntomas
 */
export class HealthMetricsModel {
  /**
   * Registrar un síntoma nuevo o actualizar si ya existe
   *
   * @param {number} userId - ID del usuario
   * @param {string} symptom - Síntoma reportado (ej: "cansancio", "dolor de pies")
   * @param {string} severity - Nivel de severidad (LOW, MEDIUM, HIGH, CRITICAL)
   * @returns {Promise<Object>} - Registro creado o actualizado
   */
  static async recordSymptom(userId, symptom, severity = 'LOW') {
    try {
      const normalizedSymptom = symptom.toLowerCase().trim();

      // Verificar si el síntoma ya existe para este usuario
      const existingQuery = `
        SELECT * FROM health_metrics 
        WHERE user_id = $1 AND LOWER(symptom) = $2
        LIMIT 1
      `;
      const existing = await executeQuery(existingQuery, [userId, normalizedSymptom]);

      if (existing && existing.length > 0) {
        // Actualizar: incrementar frecuencia y actualizar last_reported
        const updateQuery = `
          UPDATE health_metrics
          SET 
            frequency = frequency + 1,
            last_reported = NOW(),
            severity = CASE 
              WHEN $3 = 'CRITICAL' THEN 'CRITICAL'
              WHEN $3 = 'HIGH' AND severity != 'CRITICAL' THEN 'HIGH'
              WHEN $3 = 'MEDIUM' AND severity NOT IN ('CRITICAL', 'HIGH') THEN 'MEDIUM'
              ELSE severity
            END,
            updated_at = NOW()
          WHERE user_id = $1 AND LOWER(symptom) = $2
          RETURNING *
        `;
        const result = await executeQuery(updateQuery, [userId, normalizedSymptom, severity]);
        console.log(`✅ Síntoma actualizado: ${normalizedSymptom} (frecuencia: ${result[0].frequency})`);
        return result[0];
      } else {
        // Crear nuevo registro
        const insertQuery = `
          INSERT INTO health_metrics (user_id, symptom, frequency, severity, last_reported)
          VALUES ($1, $2, 1, $3, NOW())
          RETURNING *
        `;
        const result = await executeQuery(insertQuery, [userId, normalizedSymptom, severity]);
        console.log(`✅ Síntoma registrado: ${normalizedSymptom}`);
        return result[0];
      }
    } catch (error) {
      console.error('Error registrando síntoma:', error);
      throw new Error('No se pudo registrar el síntoma');
    }
  }

  /**
   * Obtener historial de síntomas de un usuario
   *
   * @param {number} userId - ID del usuario
   * @param {number} limit - Número máximo de registros (default: 20)
   * @returns {Promise<Array>} - Lista de síntomas ordenados por fecha
   */
  static async getSymptomHistory(userId, limit = 20) {
    try {
      const query = `
        SELECT 
          id,
          user_id,
          symptom,
          frequency,
          severity,
          last_reported,
          created_at,
          updated_at
        FROM health_metrics
        WHERE user_id = $1
        ORDER BY last_reported DESC
        LIMIT $2
      `;
      const results = await executeQuery(query, [userId, limit]);
      return results || [];
    } catch (error) {
      console.error('Error obteniendo historial de síntomas:', error);
      return [];
    }
  }

  /**
   * Detectar síntomas frecuentes (patrón)
   * Un síntoma es "frecuente" si se reportó 3+ veces en las últimas 24 horas
   *
   * @param {number} userId - ID del usuario
   * @param {number} minFrequency - Frecuencia mínima para considerar como patrón (default: 3)
   * @returns {Promise<Array>} - Lista de síntomas frecuentes
   */
  static async detectFrequentSymptoms(userId, minFrequency = 3) {
    try {
      const query = `
        SELECT 
          symptom,
          frequency,
          severity,
          last_reported,
          EXTRACT(HOUR FROM (NOW() - last_reported)) as hours_ago
        FROM health_metrics
        WHERE user_id = $1 
          AND frequency >= $2
          AND last_reported > NOW() - INTERVAL '24 hours'
        ORDER BY frequency DESC, last_reported DESC
      `;
      const results = await executeQuery(query, [userId, minFrequency]);

      if (results && results.length > 0) {
        console.log(`⚠️ Patrones detectados para usuario ${userId}:`, results);
      }

      return results || [];
    } catch (error) {
      console.error('Error detectando patrones:', error);
      return [];
    }
  }

  /**
   * Obtener síntomas críticos o de alta severidad
   *
   * @param {number} userId - ID del usuario
   * @returns {Promise<Array>} - Lista de síntomas graves
   */
  static async getCriticalSymptoms(userId) {
    try {
      const query = `
        SELECT 
          symptom,
          frequency,
          severity,
          last_reported
        FROM health_metrics
        WHERE user_id = $1 
          AND severity IN ('CRITICAL', 'HIGH')
          AND last_reported > NOW() - INTERVAL '7 days'
        ORDER BY severity DESC, last_reported DESC
      `;
      const results = await executeQuery(query, [userId]);
      return results || [];
    } catch (error) {
      console.error('Error obteniendo síntomas críticos:', error);
      return [];
    }
  }

  /**
   * Limpiar síntomas antiguos (más de 30 días)
   * Útil para mantener la BD limpia
   *
   * @param {number} daysOld - Número de días (default: 30)
   * @returns {Promise<number>} - Número de registros eliminados
   */
  static async cleanOldSymptoms(daysOld = 30) {
    try {
      const query = `
        DELETE FROM health_metrics
        WHERE last_reported < NOW() - INTERVAL '${daysOld} days'
        AND frequency < 2
      `;
      const result = await executeQuery(query);
      console.log(`🧹 Síntomas antiguos eliminados`);
      return result.rowCount || 0;
    } catch (error) {
      console.error('Error limpiando síntomas antiguos:', error);
      return 0;
    }
  }

  /**
   * Obtener resumen de salud del usuario (últimos 7 días)
   *
   * @param {number} userId - ID del usuario
   * @returns {Promise<Object>} - Resumen con estadísticas
   */
  static async getHealthSummary(userId) {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_symptoms,
          COUNT(DISTINCT symptom) as unique_symptoms,
          MAX(frequency) as max_frequency,
          AVG(frequency) as avg_frequency,
          COUNT(CASE WHEN severity = 'CRITICAL' THEN 1 END) as critical_count,
          COUNT(CASE WHEN severity = 'HIGH' THEN 1 END) as high_count,
          MAX(last_reported) as last_symptom_date
        FROM health_metrics
        WHERE user_id = $1
          AND last_reported > NOW() - INTERVAL '7 days'
      `;
      const result = await executeQuery(query, [userId]);
      return result[0] || {};
    } catch (error) {
      console.error('Error obteniendo resumen de salud:', error);
      return {};
    }
  }

  /**
   * Contar total de registros de síntomas
   * @returns {Promise<Object>} - Objeto con count
   */
  static async countAllSymptoms() {
    try {
      const query = 'SELECT COUNT(*) FROM health_metrics';
      const result = await executeQuery(query);
      return result[0] ?? { count: 0 };
    } catch (error) {
      console.error('❌ Error contando síntomas:', error);
      return { count: 0 };
    }
  }

  /**
   * Obtener últimos 5 síntomas registrados
   * @returns {Promise<Array>} - Lista de últimos síntomas
   */
  static async getRecent5Symptoms() {
    try {
      const query = `
        SELECT 
          id,
          user_id,
          symptom,
          frequency,
          severity,
          last_reported,
          created_at
        FROM health_metrics 
        ORDER BY created_at DESC 
        LIMIT 5
      `;
      const result = await executeQuery(query);
      return result ?? [];
    } catch (error) {
      console.error('❌ Error obteniendo últimos síntomas:', error);
      return [];
    }
  }
}
