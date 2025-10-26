import { UserModel } from '../models/user.model.js';

export class UserProfileService {
  static EXTRACTION_KEYWORDS = {
    age: ['tengo', 'soy', 'años', 'edad'],
    medical_conditions: ['diabetes', 'hipertensión', 'artritis', 'asma', 'depresión', 'ansiedad', 'alzheimer'],
    medications: ['tomo', 'medicamento', 'medicina', 'pastilla', 'inyección'],
    family: ['hijo', 'hija', 'nieto', 'nieta', 'hermano', 'hermana', 'esposo', 'esposa', 'madre', 'padre'],
  };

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
          extractedInfo.name = nameMatch[1].trim();
          break; // Usar el primer nombre encontrado
        }
      }

      // ========== EXTRACCIÓN DE EDAD ==========

      const ageMatch = message.match(/(\d{1,3})\s*años/i);
      if (ageMatch && !currentProfile.age) {
        extractedInfo.age = parseInt(ageMatch[1]);
      }

      // ========== EXTRACCIÓN DE CONDICIONES MÉDICAS ==========

      const foundConditions = [];
      for (const condition of this.EXTRACTION_KEYWORDS.medical_conditions) {
        if (lowerMessage.includes(condition)) {
          foundConditions.push(condition);
        }
      }
      if (foundConditions.length > 0) {
        const existingConditions = currentProfile.medical_conditions || [];
        extractedInfo.medical_conditions = [...new Set([...existingConditions, ...foundConditions])];
      }

      // ========== EXTRACCIÓN DE MEDICAMENTOS ==========

      if (lowerMessage.includes('tomo') || lowerMessage.includes('medicamento')) {
        const medMatch = message.match(/tomo\s+([a-záéíóú\s]+?)(?:\.|,|y|o|$)/i);
        if (medMatch) {
          const medication = medMatch[1].trim();
          const existingMeds = currentProfile.medications || [];
          extractedInfo.medications = [...new Set([...existingMeds, medication])];
        }
      }

      // ========== EXTRACCIÓN DE FAMILIA ==========

      const familyMatch = message.match(/(mi|mis)\s+([\w\s]+?)\s+(?:se llama|llamada|es)\s+([a-záéíóúA-ZÁÉÍÓÚ]+)/i);
      if (familyMatch) {
        const relation = familyMatch[2].toLowerCase(); // "nieta", "hijo", etc.
        const name = familyMatch[3]; // "María", "Juan", etc.

        const existingFamily = currentProfile.family_members || [];
        const newMember = { name, relation };

        const isDuplicate = existingFamily.some((m) => m.name.toLowerCase() === name.toLowerCase());

        if (!isDuplicate) {
          extractedInfo.family_members = [...existingFamily, newMember];
        }
      }

      // ========== EXTRACCIÓN DE PREFERENCIAS ==========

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

      return extractedInfo;
    } catch (error) {
      console.error('Error extrayendo contexto del mensaje:', error);
      return {};
    }
  }

  static async getProfile(userId) {
    try {
      return await UserModel.getProfile(userId);
    } catch (error) {
      console.error(`Error obteniendo perfil del usuario ${userId}:`, error);
      return {};
    }
  }

  static async updateProfile(userId, newData) {
    try {
      if (!userId || Object.keys(newData).length === 0) {
        return {};
      }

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

  static enrichPromptWithContext(userQuestion, userProfile) {
    try {
      let contextParts = [];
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

      let enrichedPrompt = userQuestion;

      if (contextParts.length > 0) {
        enrichedPrompt = `Contexto del usuario:\n${contextParts.join('\n')}\n\nPregunta: ${userQuestion}`;
      }

      return enrichedPrompt;
    } catch (error) {
      console.error('Error enriqueciendo prompt:', error);
      return userQuestion;
    }
  }

  static async recordInteraction(userId, userQuestion, systemResponse) {
    try {
      await this.updateProfile(userId, {
        lastInteractionTime: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error registrando interacción:', error);
    }
  }
}
