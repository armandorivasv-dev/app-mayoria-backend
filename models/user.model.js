import { executeQuery } from '../config/database.js';

export class UserModel {
  static create = async ({ email, passwordHash, name }) => {
    const query = `
      INSERT INTO users (email, password_hash, name)
      VALUES ($1, $2, $3)
      RETURNING id, email, name, created_at;
    `;
    try {
      const rows = await executeQuery(query, [email, passwordHash, name]);
      return rows[0]; // Devuelve el primer resultado (usuario creado)
    } catch (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }
  };

  static findByEmail = async (email) => {
    const query = 'SELECT * FROM users WHERE email = $1';
    try {
      const rows = await executeQuery(query, [email]);
      return rows[0] ?? null; // Devuelve el usuario o null si no existe
    } catch (error) {
      throw new Error(`Failed to find user by email: ${error.message}`);
    }
  };

  static findById = async (id) => {
    const query = 'SELECT id, email, name, user_profile, created_at FROM users WHERE id = $1';
    try {
      const rows = await executeQuery(query, [id]);
      return rows[0] ?? null; // Devuelve el usuario o null si no existe
    } catch (error) {
      throw new Error(`Failed to find user by ID: ${error.message}`);
    }
  };

  // ========== NUEVOS MÉTODOS PARA CONTEXTO PERSISTENTE ==========

  /**
   * Obtiene el perfil del usuario (información contextual)
   * @param {number} userId - ID del usuario
   * @returns {Promise<Object>} - Perfil del usuario en formato JSON
   *
   * Ejemplo de retorno:
   * {
   *   age: 75,
   *   medical_conditions: ["diabetes", "hipertensión"],
   *   medications: ["metformina"],
   *   family_members: [{ name: "María", relation: "nieta" }],
   *   preferences: { fontSize: "large" },
   *   lastInteractionTime: "2025-10-22T14:30:00Z"
   * }
   */
  static getProfile = async (userId) => {
    const query = 'SELECT user_profile FROM users WHERE id = $1';
    try {
      const rows = await executeQuery(query, [userId]);
      if (!rows[0]) {
        return {}; // Si no existe usuario, retornar perfil vacío
      }
      // PostgreSQL devuelve el JSON automáticamente parseado
      return rows[0].user_profile || {};
    } catch (error) {
      console.error(`Error obteniendo perfil del usuario ${userId}:`, error);
      return {}; // En caso de error, retornar perfil vacío
    }
  };

  /**
   * Actualiza el perfil del usuario (información contextual)
   * @param {number} userId - ID del usuario
   * @param {Object} profileData - Datos a actualizar (se fusionan con los existentes)
   * @returns {Promise<Object>} - Perfil actualizado
   *
   * Ejemplo de uso:
   * await UserModel.updateProfile(1, { age: 75, medical_conditions: ["diabetes"] })
   */
  static updateProfile = async (userId, profileData) => {
    const query = `
      UPDATE users 
      SET user_profile = COALESCE(user_profile, '{}'::jsonb) || $2::jsonb,
          updated_at = NOW()
      WHERE id = $1
      RETURNING user_profile;
    `;
    try {
      // $2 es el JSON que se fusiona con el existente usando ||
      const rows = await executeQuery(query, [userId, JSON.stringify(profileData)]);
      console.log('🔍 Rows retornadas de BD:', rows);
      console.log('🔍 rows[0]:', rows[0]);
      console.log('🔍 rows[0].user_profile:', rows[0]?.user_profile);

      // Retornar el perfil actualizado
      if (rows && rows.length > 0 && rows[0].user_profile) {
        return rows[0].user_profile;
      }

      // Si no hay resultado, obtener el perfil actual
      console.log('⚠️ No se retornó perfil de la BD, obteniendo perfil actual...');
      const profileQuery = 'SELECT user_profile FROM users WHERE id = $1';
      const profileRows = await executeQuery(profileQuery, [userId]);
      return profileRows[0]?.user_profile || {};
    } catch (error) {
      console.error(`Error actualizando perfil del usuario ${userId}:`, error);
      throw new Error(`Failed to update user profile: ${error.message}`);
    }
  };

  /**
   * Obtiene el perfil completo del usuario (incluyendo datos básicos)
   * @param {number} userId - ID del usuario
   * @returns {Promise<Object>} - Usuario con su perfil
   */
  static findByIdWithProfile = async (userId) => {
    const query = `
      SELECT id, email, name, user_profile, created_at, updated_at 
      FROM users 
      WHERE id = $1
    `;
    try {
      const rows = await executeQuery(query, [userId]);
      return rows[0] ?? null;
    } catch (error) {
      throw new Error(`Failed to find user with profile: ${error.message}`);
    }
  };
}
