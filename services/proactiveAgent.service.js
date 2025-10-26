import { TTSService } from './tts.service.js';
import { UserModel } from '../models/user.model.js';

export class ProactiveAgentService {
  static messages = {
    greetings: {
      morning: ['¡Buenos días! ¿Cómo amaneciste hoy?', 'Buenos días, espero que hayas descansado bien.'],
      afternoon: ['¡Buenas tardes! ¿Cómo va tu día?', 'Buenas tardes, ¿has almorzado ya?'],
      evening: ['¡Buenas noches! ¿Cómo estuvo tu día?', 'Buenas noches, ¿necesitas algo antes de descansar?'],
    },
    // NUEVAS CATEGORÍAS CONTEXTUALIZADAS CON RAG
    conditionCheck: {
      diabetes: [
        '¿Cómo te sientes hoy con tu diabetes?',
        '¿Notaste algo diferente en tu glucosa hoy?',
        '¿Cómo ha estado tu energía con tu diabetes?',
      ],
      hypertension: ['¿Cómo te sientes hoy con tu presión arterial?', '¿Has sentido mareos o dolores de cabeza?'],
      default: ['¿Cómo te sientes hoy?', '¿Cómo ha estado tu salud?'],
    },
    medicationStatus: {
      morning: [
        'Es hora de tu medicación de la mañana. ¿Ya la tomaste?',
        'Buenos días, no olvides tomar tus medicamentos del desayuno.',
      ],
      afternoon: [
        'Es momento de tu medicación del mediodía. ¿Ya la has tomado?',
        'Recuerda tomar tus medicamentos con el almuerzo.',
      ],
      evening: [
        'Es hora de tu medicación nocturna. ¿Ya la tomaste?',
        'No olvides tomar tus medicamentos antes de acostarte.',
      ],
    },
    lifestyleCheck: {
      diabetes: [
        '¿Realizaste alguna actividad física hoy?',
        '¿Saliste a caminar hoy? El ejercicio es muy beneficioso para tu diabetes.',
        '¿Cuántos pasos caminaste hoy?',
      ],
      default: ['¿Realizaste alguna actividad física hoy?', '¿Has salido a tomar aire fresco?'],
    },
    nutritionCheck: {
      diabetes: [
        '¿Qué desayunaste hoy? ¿Fue algo nutritivo?',
        '¿Cuidaste tu alimentación hoy?',
        '¿Comiste alimentos ricos en fibra?',
      ],
      default: ['¿Qué comiste hoy?', '¿Desayunaste algo nutritivo?'],
    },
    complicationWatch: {
      diabetes: [
        '¿Notaste algo diferente en tus pies hoy?',
        '¿Cómo está tu visión hoy?',
        '¿Sentiste hormigueo o entumecimiento?',
      ],
      default: ['¿Cómo te sientes?'],
    },
    resourceHelp: [
      '¿Necesitas información sobre recursos de salud?',
      '¿Te gustaría saber más sobre tu condición médica?',
      '¿Hay algo específico sobre tu salud que quieras conocer?',
    ],
    motivation: [
      'Recuerda que cada día es una nueva oportunidad para cuidarte.',
      'Tu salud es importante, sigue adelante.',
      'Nunca es tarde para hacer cambios positivos en tu vida.',
    ],
  };

  static getTimeOfDay() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 19) return 'afternoon';
    return 'evening';
  }

  static getRandomMessage(category, subcategory = null) {
    let messages;
    if (subcategory) {
      messages = this.messages[category][subcategory];
    } else {
      if (typeof this.messages[category] === 'object' && !Array.isArray(this.messages[category])) {
        const timeOfDay = this.getTimeOfDay();
        messages = this.messages[category][timeOfDay];
      } else {
        messages = this.messages[category];
      }
    }
    const randomIndex = Math.floor(Math.random() * messages.length);
    return messages[randomIndex];
  }

  /**
   * Obtener perfil del usuario para personalizar mensajes
   */
  static async getUserProfile(userId) {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        return null;
      }

      // user_profile ya viene parseado de PostgreSQL
      let profile = {};
      if (user.user_profile) {
        if (typeof user.user_profile === 'string') {
          profile = JSON.parse(user.user_profile);
        } else {
          profile = user.user_profile;
        }
      }

      // Agregar nombre de la tabla si no está en el perfil
      if (user.name && !profile.name) {
        profile.name = user.name;
      }

      console.log('✅ Perfil obtenido:', profile);
      return profile;
    } catch (error) {
      console.error('Error obteniendo perfil del usuario:', error);
      return null;
    }
  }

  static personalizeMessage(baseMessage, userProfile) {
    if (!userProfile) return baseMessage;

    const { name, age, medical_conditions = [], medications = [] } = userProfile;

    if (name) {
      baseMessage = baseMessage.replace(/^¡Buenos días!/m, `¡Buenos días ${name}!`);
      baseMessage = baseMessage.replace(/^¡Buenas tardes!/m, `¡Buenas tardes ${name}!`);
      baseMessage = baseMessage.replace(/^¡Buenas noches!/m, `¡Buenas noches ${name}!`);
      baseMessage = baseMessage.replace(/^Buenos días/m, `Buenos días ${name}`);
      baseMessage = baseMessage.replace(/^Buenas tardes/m, `Buenas tardes ${name}`);
      baseMessage = baseMessage.replace(/^Buenas noches/m, `Buenas noches ${name}`);
    }

    if (medications && medications.length > 0) {
      const medicationList = medications.slice(0, 2).join(' y ');
      baseMessage = baseMessage.replace('tu medicación', `tu ${medicationList}`);
      baseMessage = baseMessage.replace('tus medicamentos', `tus medicamentos (${medicationList})`);
    }

    return baseMessage;
  }

  static async generateGreeting(userId = null) {
    const timeOfDay = this.getTimeOfDay();
    let message = this.getRandomMessage('greetings', timeOfDay);

    if (userId) {
      const userProfile = await this.getUserProfile(userId);
      message = this.personalizeMessage(message, userProfile);
    }

    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateConditionCheck(userId = null) {
    let message;
    let userProfile = null;

    if (userId) {
      userProfile = await this.getUserProfile(userId);
    }

    if (userProfile && userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
      const condition = userProfile.medical_conditions[0].toLowerCase();
      message = this.getRandomMessage('conditionCheck', condition);
    } else {
      message = this.getRandomMessage('conditionCheck', 'default');
    }

    if (userProfile) {
      message = this.personalizeMessage(message, userProfile);
    }

    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateMedicationReminder(userId = null) {
    const timeOfDay = this.getTimeOfDay();
    let message = this.getRandomMessage('medicationStatus', timeOfDay);

    if (userId) {
      const userProfile = await this.getUserProfile(userId);
      message = this.personalizeMessage(message, userProfile);
    }

    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateLifestyleCheck(userId = null) {
    let message;
    let userProfile = null;

    if (userId) {
      userProfile = await this.getUserProfile(userId);
    }

    if (userProfile && userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
      const condition = userProfile.medical_conditions[0].toLowerCase();
      message = this.getRandomMessage('lifestyleCheck', condition);
    } else {
      message = this.getRandomMessage('lifestyleCheck', 'default');
    }

    if (userProfile) {
      message = this.personalizeMessage(message, userProfile);
    }

    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateNutritionCheck(userId = null) {
    let message;
    let userProfile = null;

    if (userId) {
      userProfile = await this.getUserProfile(userId);
    }

    if (userProfile && userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
      const condition = userProfile.medical_conditions[0].toLowerCase();
      message = this.getRandomMessage('nutritionCheck', condition);
    } else {
      message = this.getRandomMessage('nutritionCheck', 'default');
    }

    if (userProfile) {
      message = this.personalizeMessage(message, userProfile);
    }

    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateComplicationWatch(userId = null) {
    let message;
    let userProfile = null;

    if (userId) {
      userProfile = await this.getUserProfile(userId);
    }

    if (userProfile && userProfile.medical_conditions && userProfile.medical_conditions.length > 0) {
      const condition = userProfile.medical_conditions[0].toLowerCase();
      message = this.getRandomMessage('complicationWatch', condition);
    } else {
      message = this.getRandomMessage('complicationWatch', 'default');
    }

    if (userProfile) {
      message = this.personalizeMessage(message, userProfile);
    }

    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateResourceHelp(userId = null) {
    let message = this.getRandomMessage('resourceHelp');

    if (userId) {
      const userProfile = await this.getUserProfile(userId);
      message = this.personalizeMessage(message, userProfile);
    }

    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateMotivationalMessage(userId = null) {
    let message = this.getRandomMessage('motivation');

    if (userId) {
      const userProfile = await this.getUserProfile(userId);
      message = this.personalizeMessage(message, userProfile);
    }

    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateTimeBasedMessage(userId = null) {
    const hour = new Date().getHours();
    let type;

    if ((hour >= 7 && hour <= 9) || (hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 21)) {
      type = 'medication';
    } else {
      const types = ['conditionCheck', 'lifestyleCheck', 'nutritionCheck', 'complicationWatch', 'motivation'];
      type = types[Math.floor(Math.random() * types.length)];
    }

    let response;
    switch (type) {
      case 'medication':
        response = await this.generateMedicationReminder(userId);
        break;
      case 'conditionCheck':
        response = await this.generateConditionCheck(userId);
        break;
      case 'lifestyleCheck':
        response = await this.generateLifestyleCheck(userId);
        break;
      case 'nutritionCheck':
        response = await this.generateNutritionCheck(userId);
        break;
      case 'complicationWatch':
        response = await this.generateComplicationWatch(userId);
        break;
      case 'motivation':
        response = await this.generateMotivationalMessage(userId);
        break;
      default:
        response = await this.generateGreeting(userId);
    }

    return response;
  }
}
