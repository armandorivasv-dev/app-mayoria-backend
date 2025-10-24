import { UserModel } from '../models/user.model.js';
import { LLMService } from './llm.service.js';

/**
 * UserProfileService
 *
 * Responsabilidades:
 * 1. Extraer información contextual de los mensajes del usuario
 * 2. Guardar esa información en la BD
 * 3. Usar esa información para personalizar respuestas
 *
 * Ejemplo de flujo:
 * Usuario: "Tengo 75 años y diabetes"
 *   ↓
 * Extrae: { age: 75, medical_conditions: ["diabetes"] }
 *   ↓
 * Guarda en BD
 *   ↓
 * Usuario pregunta después: "¿Qué puedo desayunar?"
 *   ↓
 * Carga perfil: { age: 75, medical_conditions: ["diabetes"] }
 *   ↓
 * Enriquece prompt: "El usuario tiene 75 años y diabetes. Pregunta: ¿Qué puedo desayunar?"
 *   ↓
 * LLM responde personalizado
 */
export class UserProfileService {
  /**
   * Palabras clave para detectar información en los mensajes
   * Se usan para extraer automáticamente datos del usuario
   */
  static EXTRACTION_KEYWORDS = {
    age: ['tengo', 'soy', 'años', 'edad'],
    medical_conditions: ['diabetes', 'hipertensión', 'artritis', 'asma', 'depresión', 'ansiedad', 'alzheimer'],
    medications: ['tomo', 'medicamento', 'medicina', 'pastilla', 'inyección'],
    family: ['hijo', 'hija', 'nieto', 'nieta', 'hermano', 'hermana', 'esposo', 'esposa', 'madre', 'padre'],
  };

  /**
   * Extrae información contextual del mensaje del usuario
   *
   * @param {string} message - Mensaje del usuario
   * @param {Object} currentProfile - Perfil actual del usuario
   * @returns {Promise<Object>} - Información nueva extraída
   *
   * Ejemplo:
   * Input: "Tengo 75 años"
   * Output: { age: 75 }
   */
  static async extractContextFromMessage(message, currentProfile = {}) {
    try {
      const extractedInfo = {};
      const lowerMessage = message.toLowerCase();

      const namePatterns = [
        /me\s+llamo\s+([a-záéíóúA-ZÁÉÍÓÚ]+)/i, // "me llamo María"
        /mi\s+nombre\s+es\s+([a-záéíóúA-ZÁÉÍÓÚ]+)/i, // "mi nombre es María"
        /soy\s+([a-záéíóúA-ZÁÉÍÓÚ]+)/i, // "soy María"
        /llámame\s+([a-záéíóúA-ZÁÉÍÓÚ]+)/i, // "llámame María"
      ];

      for (const pattern of namePatterns) {
        const nameMatch = message.match(pattern);
        if (nameMatch && !currentProfile.name) {
          // Solo guardar si no existe ya en el perfil
          extractedInfo.name = nameMatch[1].trim();
          break; // Usar el primer nombre encontrado
        }
      }

      // ========== EXTRACCIÓN DE EDAD ==========
      // Buscar patrones como "tengo 75 años", "soy de 80 años", etc.
      const ageMatch = message.match(/(\d{1,3})\s*años/i);
      if (ageMatch && !currentProfile.age) {
        // Solo guardar si no existe ya en el perfil
        extractedInfo.age = parseInt(ageMatch[1]);
      }

      // ========== EXTRACCIÓN DE CONDICIONES MÉDICAS ==========
      // Buscar palabras clave de condiciones médicas
      const foundConditions = [];
      for (const condition of this.EXTRACTION_KEYWORDS.medical_conditions) {
        if (lowerMessage.includes(condition)) {
          foundConditions.push(condition);
        }
      }
      if (foundConditions.length > 0) {
        // Fusionar con condiciones existentes
        const existingConditions = currentProfile.medical_conditions || [];
        extractedInfo.medical_conditions = [
          ...new Set([...existingConditions, ...foundConditions]), // Eliminar duplicados
        ];
      }

      // ========== EXTRACCIÓN DE MEDICAMENTOS ==========
      // Si menciona medicamentos, extraer nombres
      if (lowerMessage.includes('tomo') || lowerMessage.includes('medicamento')) {
        // Buscar palabras después de "tomo" o "medicamento"
        const medMatch = message.match(/tomo\s+([a-záéíóú\s]+?)(?:\.|,|y|o|$)/i);
        if (medMatch) {
          const medication = medMatch[1].trim();
          const existingMeds = currentProfile.medications || [];
          extractedInfo.medications = [...new Set([...existingMeds, medication])];
        }
      }

      // ========== EXTRACCIÓN DE FAMILIA ==========
      // Buscar menciones de familia
      const familyMatch = message.match(/(mi|mis)\s+([\w\s]+?)\s+(?:se llama|llamada|es)\s+([a-záéíóúA-ZÁÉÍÓÚ]+)/i);
      if (familyMatch) {
        const relation = familyMatch[2].toLowerCase(); // "nieta", "hijo", etc.
        const name = familyMatch[3]; // "María", "Juan", etc.

        const existingFamily = currentProfile.family_members || [];
        const newMember = { name, relation };

        // Evitar duplicados
        const isDuplicate = existingFamily.some((m) => m.name.toLowerCase() === name.toLowerCase());

        if (!isDuplicate) {
          extractedInfo.family_members = [...existingFamily, newMember];
        }
      }

      // ========== EXTRACCIÓN DE PREFERENCIAS ==========
      // Buscar preferencias de comunicación
      if (lowerMessage.includes('mensaje corto') || lowerMessage.includes('respuesta corta')) {
        extractedInfo.preferences = {
          ...currentProfile.preferences,
          messageLength: 'short',
        };
      }
      if (lowerMessage.includes('letra grande') || lowerMessage.includes('tamaño grande')) {
        extractedInfo.preferences = {
          ...currentProfile.preferences,
          fontSize: 'large',
        };
      }

      // Registrar lo que se extrajo (para debugging)
      if (Object.keys(extractedInfo).length > 0) {
        console.log('✅ Información extraída del mensaje:', extractedInfo);
      }

      return extractedInfo;
    } catch (error) {
      console.error('Error extrayendo contexto del mensaje:', error);
      return {}; // En caso de error, retornar objeto vacío
    }
  }

  /**
   * Obtiene el perfil del usuario
   *
   * @param {number|string} userId - ID del usuario
   * @returns {Promise<Object>} - Perfil del usuario
   */
  static async getProfile(userId) {
    try {
      return await UserModel.getProfile(userId);
    } catch (error) {
      console.error(`Error obteniendo perfil del usuario ${userId}:`, error);
      return {};
    }
  }

  /**
   * Actualiza el perfil del usuario con nueva información
   *
   * @param {number|string} userId - ID del usuario
   * @param {Object} newData - Datos a actualizar
   * @returns {Promise<Object>} - Perfil actualizado
   */
  static async updateProfile(userId, newData) {
    try {
      if (!userId || Object.keys(newData).length === 0) {
        return {};
      }

      // Agregar timestamp de última interacción
      const dataToSave = {
        ...newData,
        lastInteractionTime: new Date().toISOString(),
      };

      const updatedProfile = await UserModel.updateProfile(userId, dataToSave);
      console.log(`✅ Perfil del usuario ${userId} actualizado`);
      return updatedProfile;
    } catch (error) {
      console.error(`Error actualizando perfil del usuario ${userId}:`, error);
      return {};
    }
  }

  /**
   * Enriquece el prompt del LLM con información del perfil del usuario
   *
   * @param {string} userQuestion - Pregunta del usuario
   * @param {Object} userProfile - Perfil del usuario
   * @returns {string} - Prompt enriquecido
   *
   * Ejemplo:
   * Input: "¿Qué puedo desayunar?"
   * Profile: { age: 75, medical_conditions: ["diabetes"] }
   * Output: "El usuario es una persona de 75 años con diabetes.
   *          Pregunta: ¿Qué puedo desayunar?
   *          Responde considerando su edad y condiciones médicas."
   */
  static enrichPromptWithContext(userQuestion, userProfile) {
    try {
      let contextParts = [];

      // Construir contexto basado en el perfil
      if (userProfile.name) {
        contextParts.push(`El usuario se llama ${userProfile.name}.`);
      }

      if (userProfile.age) {
        contextParts.push(`Tiene ${userProfile.age} años.`);
      }

      if (userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
        const conditions = userProfile.medical_conditions.join(', ');
        contextParts.push(`Tiene las siguientes condiciones médicas: ${conditions}.`);
      }

      if (userProfile.medications && userProfile.medications.length > 0) {
        const meds = userProfile.medications.join(', ');
        contextParts.push(`Toma los siguientes medicamentos: ${meds}.`);
      }

      if (userProfile.family_members && userProfile.family_members.length > 0) {
        const family = userProfile.family_members.map((m) => `${m.name} (${m.relation})`).join(', ');
        contextParts.push(`Familia: ${family}.`);
      }

      if (userProfile.preferences?.messageLength === 'short') {
        contextParts.push('El usuario prefiere respuestas cortas y concisas.');
      }

      if (userProfile.preferences?.fontSize === 'large') {
        contextParts.push('El usuario prefiere texto con tamaño de letra grande.');
      }

      // Construir el prompt final
      let enrichedPrompt = userQuestion;

      if (contextParts.length > 0) {
        enrichedPrompt = `Contexto del usuario:\n${contextParts.join('\n')}\n\nPregunta: ${userQuestion}`;
      }

      return enrichedPrompt;
    } catch (error) {
      console.error('Error enriqueciendo prompt:', error);
      return userQuestion; // En caso de error, retornar pregunta original
    }
  }

  /**
   * Registra una interacción del usuario en su perfil
   * Esto es útil para rastrear cuándo fue la última interacción
   *
   * @param {number|string} userId - ID del usuario
   * @param {string} userQuestion - Pregunta del usuario
   * @param {string} systemResponse - Respuesta del sistema
   * @returns {Promise<void>}
   */
  static async recordInteraction(userId, userQuestion, systemResponse) {
    try {
      // Actualizar timestamp de última interacción
      await this.updateProfile(userId, {
        lastInteractionTime: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error registrando interacción:', error);
      // No lanzar error, solo registrar en logs
    }
  }
}
