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

  /**
   * Personalizar mensaje con contexto del usuario
   */
  static personalizeMessage(baseMessage, userProfile) {
    if (!userProfile) return baseMessage;

    const { name, age, medical_conditions = [], medications = [] } = userProfile;

    // Personalizar con nombre
    if (name) {
      baseMessage = baseMessage.replace(/^¡Buenos días!/m, `¡Buenos días ${name}!`);
      baseMessage = baseMessage.replace(/^¡Buenas tardes!/m, `¡Buenas tardes ${name}!`);
      baseMessage = baseMessage.replace(/^¡Buenas noches!/m, `¡Buenas noches ${name}!`);
      baseMessage = baseMessage.replace(/^Buenos días/m, `Buenos días ${name}`);
      baseMessage = baseMessage.replace(/^Buenas tardes/m, `Buenas tardes ${name}`);
      baseMessage = baseMessage.replace(/^Buenas noches/m, `Buenas noches ${name}`);
    }

    // Personalizar medicamentos con nombre específico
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

  /**
   * Generar mensaje de verificación de condición médica
   * Integrado con RAG: diabetes-definicion, diabetes-monitoreo
   */
  static async generateConditionCheck(userId = null) {
    let message;
    let userProfile = null;

    if (userId) {
      userProfile = await this.getUserProfile(userId);
    }

    // Seleccionar mensaje según condición médica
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

  /**
   * Generar recordatorio de medicación
   * Integrado con RAG: diabetes-medicamentos
   */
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

  /**
   * Generar mensaje de estilo de vida
   * Integrado con RAG: diabetes-ejercicio
   */
  static async generateLifestyleCheck(userId = null) {
    let message;
    let userProfile = null;

    if (userId) {
      userProfile = await this.getUserProfile(userId);
    }

    // Seleccionar mensaje según condición médica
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

  /**
   * Generar mensaje de nutrición
   * Integrado con RAG: diabetes-alimentacion
   */
  static async generateNutritionCheck(userId = null) {
    let message;
    let userProfile = null;

    if (userId) {
      userProfile = await this.getUserProfile(userId);
    }

    // Seleccionar mensaje según condición médica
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

  /**
   * Generar mensaje de vigilancia de complicaciones
   * Integrado con RAG: diabetes-complicaciones
   */
  static async generateComplicationWatch(userId = null) {
    let message;
    let userProfile = null;

    if (userId) {
      userProfile = await this.getUserProfile(userId);
    }

    // Seleccionar mensaje según condición médica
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

  /**
   * Generar mensaje de recursos
   * Integrado con RAG: diabetes-recursos
   */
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

  /**
   * Generar mensaje basado en tiempo
   * Selecciona automáticamente el tipo de mensaje según la hora
   */
  static async generateTimeBasedMessage(userId = null) {
    const hour = new Date().getHours();
    let type;

    // Horarios específicos para medicación
    if ((hour >= 7 && hour <= 9) || (hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 21)) {
      type = 'medication';
    } else {
      // Rotar entre diferentes tipos de mensajes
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

////BEFORE OPTIMICE MESSAGES
// import { TTSService } from './tts.service.js';
// import { UserModel } from '../models/user.model.js';

// export class ProactiveAgentService {
//   static messages = {
//     greetings: {
//       morning: ['¡Buenos días! ¿Cómo amaneciste hoy?', 'Buenos días, espero que hayas descansado bien.'],
//       afternoon: ['¡Buenas tardes! ¿Cómo va tu día?', 'Buenas tardes, ¿has almorzado ya?'],
//       evening: ['¡Buenas noches! ¿Cómo estuvo tu día?', 'Buenas noches, ¿necesitas algo antes de descansar?'],
//     },
//     wellness: [
//       '¿Cómo te sientes hoy?',
//       '¿Has tomado suficiente agua hoy?',
//       '¿Has salido a dar un paseo hoy? El aire fresco es muy beneficioso.',
//     ],
//     motivation: [
//       'Recuerda que cada día es una nueva oportunidad para hacer algo que te guste.',
//       'La edad es solo un número, lo importante es cómo te sientes.',
//       'Nunca es tarde para aprender algo nuevo.',
//     ],
//     health: {
//       morning: [
//         'Recuerda tomar tus medicamentos del desayuno.',
//         'Es importante desayunar algo nutritivo para comenzar bien el día.',
//       ],
//       afternoon: [
//         'Recuerda tomar tus medicamentos del almuerzo.',
//         'Una siesta corta después del almuerzo puede ser beneficiosa.',
//       ],
//       evening: [
//         'Recuerda tomar tus medicamentos de la noche.',
//         'Trata de cenar al menos 2 horas antes de acostarte para un mejor descanso.',
//       ],
//     },
//     reengagement: [
//       '¿Hay algo en lo que pueda ayudarte hoy?',
//       'Estoy aquí para asistirte, ¿necesitas información sobre algún tema?',
//       '¿Te gustaría que conversemos sobre algo en particular?',
//     ],
//     medication: {
//       morning: [
//         'Es hora de tomar tu medicación de la mañana. ¿Necesitas que te recuerde cuáles son?',
//         'Buenos días, no olvides tomar tus medicamentos del desayuno.',
//       ],
//       afternoon: [
//         'Es momento de tu medicación del mediodía. ¿Ya la has tomado?',
//         'Recuerda tomar tus medicamentos con el almuerzo.',
//       ],
//       evening: [
//         'Es hora de tu medicación nocturna. Recuerda tomarla antes de acostarte.',
//         'No olvides tomar tus medicamentos de la noche.',
//       ],
//     },
//   };

//   static getTimeOfDay() {
//     const hour = new Date().getHours();
//     if (hour >= 5 && hour < 12) return 'morning';
//     if (hour >= 12 && hour < 19) return 'afternoon';
//     return 'evening';
//   }

//   static getRandomMessage(category, subcategory = null) {
//     let messages;
//     if (subcategory) {
//       messages = this.messages[category][subcategory];
//     } else {
//       if (typeof this.messages[category] === 'object' && !Array.isArray(this.messages[category])) {
//         const timeOfDay = this.getTimeOfDay();
//         messages = this.messages[category][timeOfDay];
//       } else {
//         messages = this.messages[category];
//       }
//     }
//     const randomIndex = Math.floor(Math.random() * messages.length);
//     return messages[randomIndex];
//   }

//   /**
//    * Obtener perfil del usuario para personalizar mensajes
//    */
//   static async getUserProfile(userId) {
//     try {
//       const user = await UserModel.findById(userId);
//       if (!user) {
//         return null;
//       }

//       // user_profile ya viene parseado de PostgreSQL
//       let profile = {};
//       if (user.user_profile) {
//         if (typeof user.user_profile === 'string') {
//           profile = JSON.parse(user.user_profile);
//         } else {
//           profile = user.user_profile;
//         }
//       }

//       // Agregar nombre de la tabla si no está en el perfil
//       if (user.name && !profile.name) {
//         profile.name = user.name;
//       }

//       console.log('✅ Perfil obtenido:', profile);
//       return profile;
//     } catch (error) {
//       console.error('Error obteniendo perfil del usuario:', error);
//       return null;
//     }
//   }

//   /**
//    * Personalizar mensaje con contexto del usuario
//    */
//   static personalizeMessage(baseMessage, userProfile) {
//     if (!userProfile) return baseMessage;

//     const { name, age, medical_conditions = [], medications = [], family_members = [] } = userProfile;

//     // Personalizar con nombre - usar regex para reemplazar al inicio de frases
//     if (name) {
//       baseMessage = baseMessage.replace(/^¡Buenos días!/m, `¡Buenos días ${name}!`);
//       baseMessage = baseMessage.replace(/^¡Buenas tardes!/m, `¡Buenas tardes ${name}!`);
//       baseMessage = baseMessage.replace(/^¡Buenas noches!/m, `¡Buenas noches ${name}!`);
//       baseMessage = baseMessage.replace(/^Buenos días/m, `Buenos días ${name}`);
//       baseMessage = baseMessage.replace(/^Buenas tardes/m, `Buenas tardes ${name}`);
//       baseMessage = baseMessage.replace(/^Buenas noches/m, `Buenas noches ${name}`);
//       baseMessage = baseMessage.replace(/^Hola/m, `Hola ${name}`);
//     }

//     // Personalizar con condiciones médicas
//     if (medical_conditions && medical_conditions.length > 0) {
//       const condition = medical_conditions[0];
//       baseMessage = baseMessage.replace('¿Cómo te sientes hoy?', `¿Cómo te sientes hoy con tu ${condition}?`);
//     }

//     // Personalizar medicamentos
//     if (medications && medications.length > 0) {
//       const medicationList = medications.slice(0, 2).join(' y ');
//       baseMessage = baseMessage.replace('tus medicamentos', `tus medicamentos (${medicationList})`);
//     }

//     // Personalizar con familia
//     if (family_members && family_members.length > 0) {
//       const familyName = family_members[0].name;
//       baseMessage = baseMessage.replace('alguien', familyName);
//     }

//     return baseMessage;
//   }

//   static async generateGreeting(userId = null) {
//     const timeOfDay = this.getTimeOfDay();
//     let message = this.getRandomMessage('greetings', timeOfDay);

//     if (userId) {
//       const userProfile = await this.getUserProfile(userId);
//       message = this.personalizeMessage(message, userProfile);
//     }

//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateWellnessCheck(userId = null) {
//     let message = this.getRandomMessage('wellness');

//     if (userId) {
//       const userProfile = await this.getUserProfile(userId);
//       message = this.personalizeMessage(message, userProfile);
//     }

//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateMotivationalMessage(userId = null) {
//     let message = this.getRandomMessage('motivation');

//     if (userId) {
//       const userProfile = await this.getUserProfile(userId);
//       message = this.personalizeMessage(message, userProfile);
//     }

//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateHealthTip(userId = null) {
//     let message = this.getRandomMessage('health');

//     if (userId) {
//       const userProfile = await this.getUserProfile(userId);
//       message = this.personalizeMessage(message, userProfile);
//     }

//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateMedicationReminder(userId = null) {
//     let message = this.getRandomMessage('medication');

//     if (userId) {
//       const userProfile = await this.getUserProfile(userId);
//       message = this.personalizeMessage(message, userProfile);
//     }

//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateReengagementMessage(userId = null) {
//     let message = this.getRandomMessage('reengagement');

//     if (userId) {
//       const userProfile = await this.getUserProfile(userId);
//       message = this.personalizeMessage(message, userProfile);
//     }

//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateTimeBasedMessage(userId = null) {
//     const hour = new Date().getHours();
//     let type;

//     if (hour >= 7 && hour <= 9) {
//       type = 'medication';
//     } else if (hour >= 12 && hour <= 14) {
//       type = 'medication';
//     } else if (hour >= 19 && hour <= 21) {
//       type = 'medication';
//     } else {
//       const types = ['wellness', 'motivation', 'health'];
//       type = types[Math.floor(Math.random() * types.length)];
//     }

//     let response;
//     switch (type) {
//       case 'medication':
//         response = await this.generateMedicationReminder(userId);
//         break;
//       case 'wellness':
//         response = await this.generateWellnessCheck(userId);
//         break;
//       case 'motivation':
//         response = await this.generateMotivationalMessage(userId);
//         break;
//       case 'health':
//         response = await this.generateHealthTip(userId);
//         break;
//       default:
//         response = await this.generateWellnessCheck(userId);
//     }

//     return response;
//   }
// }

////BEFORE CONTEXT PERSISTENT
// import { TTSService } from './tts.service.js';

// export class ProactiveAgentService {
//   static messages = {
//     greetings: {
//       morning: ['¡Buenos días! ¿Cómo amaneciste hoy?', 'Buenos días, espero que hayas descansado bien.'],
//       afternoon: ['¡Buenas tardes! ¿Cómo va tu día?', 'Buenas tardes, ¿has almorzado ya?'],
//       evening: ['¡Buenas noches! ¿Cómo estuvo tu día?', 'Buenas noches, ¿necesitas algo antes de descansar?'],
//     },
//     wellness: [
//       '¿Cómo te sientes hoy?',
//       '¿Has tomado suficiente agua hoy?',
//       '¿Has salido a dar un paseo hoy? El aire fresco es muy beneficioso.',
//     ],
//     motivation: [
//       'Recuerda que cada día es una nueva oportunidad para hacer algo que te guste.',
//       'La edad es solo un número, lo importante es cómo te sientes.',
//       'Nunca es tarde para aprender algo nuevo.',
//     ],
//     health: {
//       morning: [
//         'Recuerda tomar tus medicamentos del desayuno.',
//         'Es importante desayunar algo nutritivo para comenzar bien el día.',
//       ],
//       afternoon: [
//         'Recuerda tomar tus medicamentos del almuerzo.',
//         'Una siesta corta después del almuerzo puede ser beneficiosa.',
//       ],
//       evening: [
//         'Recuerda tomar tus medicamentos de la noche.',
//         'Trata de cenar al menos 2 horas antes de acostarte para un mejor descanso.',
//       ],
//     },
//     reengagement: [
//       '¿Hay algo en lo que pueda ayudarte hoy?',
//       'Estoy aquí para asistirte, ¿necesitas información sobre algún tema?',
//       '¿Te gustaría que conversemos sobre algo en particular?',
//     ],
//     medication: {
//       morning: [
//         'Es hora de tomar tu medicación de la mañana. ¿Necesitas que te recuerde cuáles son?',
//         'Buenos días, no olvides tomar tus medicamentos del desayuno.',
//       ],
//       afternoon: [
//         'Es momento de tu medicación del mediodía. ¿Ya la has tomado?',
//         'Recuerda tomar tus medicamentos con el almuerzo.',
//       ],
//       evening: [
//         'Es hora de tu medicación nocturna. Recuerda tomarla antes de acostarte.',
//         'No olvides tomar tus medicamentos de la noche.',
//       ],
//     },
//   };

//   static getTimeOfDay() {
//     const hour = new Date().getHours();
//     if (hour >= 5 && hour < 12) return 'morning';
//     if (hour >= 12 && hour < 19) return 'afternoon';
//     return 'evening';
//   }

//   static getRandomMessage(category, subcategory = null) {
//     let messages;
//     if (subcategory) {
//       messages = this.messages[category][subcategory];
//     } else {
//       if (typeof this.messages[category] === 'object' && !Array.isArray(this.messages[category])) {
//         // Si la categoría tiene subcategorías basadas en hora del día
//         const timeOfDay = this.getTimeOfDay();
//         messages = this.messages[category][timeOfDay];
//       } else {
//         messages = this.messages[category];
//       }
//     }
//     const randomIndex = Math.floor(Math.random() * messages.length);
//     return messages[randomIndex];
//   }

//   static async generateGreeting() {
//     const timeOfDay = this.getTimeOfDay();
//     const message = this.getRandomMessage('greetings', timeOfDay);
//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateWellnessCheck() {
//     const message = this.getRandomMessage('wellness');
//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateMotivationalMessage() {
//     const message = this.getRandomMessage('motivation');
//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateHealthTip() {
//     const message = this.getRandomMessage('health');
//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateMedicationReminder() {
//     const message = this.getRandomMessage('medication');
//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateReengagementMessage() {
//     const message = this.getRandomMessage('reengagement');
//     const audioUrl = await TTSService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateTimeBasedMessage() {
//     const hour = new Date().getHours();
//     let type;

//     // Horarios inteligentes para medicación
//     if (hour >= 7 && hour <= 9) {
//       type = 'medication'; // Medicación de la mañana
//     } else if (hour >= 12 && hour <= 14) {
//       type = 'medication'; // Medicación del mediodía
//     } else if (hour >= 19 && hour <= 21) {
//       type = 'medication'; // Medicación de la noche
//     } else {
//       // Si no es hora de medicación, enviar otro tipo de mensaje
//       const types = ['wellness', 'motivation', 'health'];
//       type = types[Math.floor(Math.random() * types.length)];
//     }

//     let response;
//     switch (type) {
//       case 'medication':
//         response = await this.generateMedicationReminder();
//         break;
//       case 'wellness':
//         response = await this.generateWellnessCheck();
//         break;
//       case 'motivation':
//         response = await this.generateMotivationalMessage();
//         break;
//       case 'health':
//         response = await this.generateHealthTip();
//         break;
//       default:
//         response = await this.generateWellnessCheck();
//     }

//     return response;
//   }
// }
// import { ttsService } from './tts.service.js';

// export class ProactiveAgentService {
//   static messages = {
//     greetings: {
//       morning: ['¡Buenos días! ¿Cómo amaneciste hoy?', 'Buenos días, espero que hayas descansado bien.'],
//       afternoon: ['¡Buenas tardes! ¿Cómo va tu día?', 'Buenas tardes, ¿has almorzado ya?'],
//       evening: ['¡Buenas noches! ¿Cómo estuvo tu día?', 'Buenas noches, ¿necesitas algo antes de descansar?'],
//     },
//     wellness: [
//       '¿Cómo te sientes hoy?',
//       '¿Has tomado suficiente agua hoy?',
//       '¿Has salido a dar un paseo hoy? El aire fresco es muy beneficioso.',
//     ],
//     motivation: [
//       'Recuerda que cada día es una nueva oportunidad para hacer algo que te guste.',
//       'La edad es solo un número, lo importante es cómo te sientes.',
//       'Nunca es tarde para aprender algo nuevo.',
//     ],
//     health: {
//       morning: [
//         'Recuerda tomar tus medicamentos del desayuno.',
//         'Es importante desayunar algo nutritivo para comenzar bien el día.',
//       ],
//       afternoon: [
//         'Recuerda tomar tus medicamentos del almuerzo.',
//         'Una siesta corta después del almuerzo puede ser beneficiosa.',
//       ],
//       evening: [
//         'Recuerda tomar tus medicamentos de la noche.',
//         'Trata de cenar al menos 2 horas antes de acostarte para un mejor descanso.',
//       ],
//     },
//     reengagement: [
//       '¿Hay algo en lo que pueda ayudarte hoy?',
//       'Estoy aquí para asistirte, ¿necesitas información sobre algún tema?',
//       '¿Te gustaría que conversemos sobre algo en particular?',
//     ],
//     medication: {
//       morning: [
//         'Es hora de tomar tu medicación de la mañana. ¿Necesitas que te recuerde cuáles son?',
//         'Buenos días, no olvides tomar tus medicamentos del desayuno.',
//       ],
//       afternoon: [
//         'Es momento de tu medicación del mediodía. ¿Ya la has tomado?',
//         'Recuerda tomar tus medicamentos con el almuerzo.',
//       ],
//       evening: [
//         'Es hora de tu medicación nocturna. Recuerda tomarla antes de acostarte.',
//         'No olvides tomar tus medicamentos de la noche.',
//       ],
//     },
//   };

//   static getTimeOfDay() {
//     const hour = new Date().getHours();
//     if (hour >= 5 && hour < 12) return 'morning';
//     if (hour >= 12 && hour < 19) return 'afternoon';
//     return 'evening';
//   }

//   static getRandomMessage(category, subcategory = null) {
//     let messages;
//     if (subcategory) {
//       messages = this.messages[category][subcategory];
//     } else {
//       if (typeof this.messages[category] === 'object' && !Array.isArray(this.messages[category])) {
//         // Si la categoría tiene subcategorías basadas en hora del día
//         const timeOfDay = this.getTimeOfDay();
//         messages = this.messages[category][timeOfDay];
//       } else {
//         messages = this.messages[category];
//       }
//     }
//     const randomIndex = Math.floor(Math.random() * messages.length);
//     return messages[randomIndex];
//   }

//   static async generateGreeting() {
//     const timeOfDay = this.getTimeOfDay();
//     const message = this.getRandomMessage('greetings', timeOfDay);
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateWellnessCheck() {
//     const message = this.getRandomMessage('wellness');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateMotivationalMessage() {
//     const message = this.getRandomMessage('motivation');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateHealthTip() {
//     const message = this.getRandomMessage('health');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateMedicationReminder() {
//     const message = this.getRandomMessage('medication');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateReengagementMessage() {
//     const message = this.getRandomMessage('reengagement');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   static async generateTimeBasedMessage() {
//     const hour = new Date().getHours();
//     let type;

//     // Horarios inteligentes para medicación
//     if (hour >= 7 && hour <= 9) {
//       type = 'medication'; // Medicación de la mañana
//     } else if (hour >= 12 && hour <= 14) {
//       type = 'medication'; // Medicación del mediodía
//     } else if (hour >= 19 && hour <= 21) {
//       type = 'medication'; // Medicación de la noche
//     } else {
//       // Si no es hora de medicación, enviar otro tipo de mensaje
//       const types = ['wellness', 'motivation', 'health'];
//       type = types[Math.floor(Math.random() * types.length)];
//     }

//     let response;
//     switch (type) {
//       case 'medication':
//         response = await this.generateMedicationReminder();
//         break;
//       case 'wellness':
//         response = await this.generateWellnessCheck();
//         break;
//       case 'motivation':
//         response = await this.generateMotivationalMessage();
//         break;
//       case 'health':
//         response = await this.generateHealthTip();
//         break;
//       default:
//         response = await this.generateWellnessCheck();
//     }

//     return response;
//   }
// }

// import { ttsService } from './tts.service.js';

// class ProactiveAgentService {
//   constructor() {
//     this.messages = {
//       greetings: {
//         morning: ['¡Buenos días! ¿Cómo amaneciste hoy?', 'Buenos días, espero que hayas descansado bien.'],
//         afternoon: ['¡Buenas tardes! ¿Cómo va tu día?', 'Buenas tardes, ¿has almorzado ya?'],
//         evening: ['¡Buenas noches! ¿Cómo estuvo tu día?', 'Buenas noches, ¿necesitas algo antes de descansar?'],
//       },
//       wellness: [
//         '¿Cómo te sientes hoy?',
//         '¿Has tomado suficiente agua hoy?',
//         '¿Has salido a dar un paseo hoy? El aire fresco es muy beneficioso.',
//       ],
//       motivation: [
//         'Recuerda que cada día es una nueva oportunidad para hacer algo que te guste.',
//         'La edad es solo un número, lo importante es cómo te sientes.',
//         'Nunca es tarde para aprender algo nuevo.',
//       ],
//       health: {
//         morning: [
//           'Recuerda tomar tus medicamentos del desayuno.',
//           'Es importante desayunar algo nutritivo para comenzar bien el día.',
//         ],
//         afternoon: [
//           'Recuerda tomar tus medicamentos del almuerzo.',
//           'Una siesta corta después del almuerzo puede ser beneficiosa.',
//         ],
//         evening: [
//           'Recuerda tomar tus medicamentos de la noche.',
//           'Trata de cenar al menos 2 horas antes de acostarte para un mejor descanso.',
//         ],
//       },
//       reengagement: [
//         '¿Hay algo en lo que pueda ayudarte hoy?',
//         'Estoy aquí para asistirte, ¿necesitas información sobre algún tema?',
//         '¿Te gustaría que conversemos sobre algo en particular?',
//       ],
//       medication: {
//         morning: [
//           'Es hora de tomar tu medicación de la mañana. ¿Necesitas que te recuerde cuáles son?',
//           'Buenos días, no olvides tomar tus medicamentos del desayuno.',
//         ],
//         afternoon: [
//           'Es momento de tu medicación del mediodía. ¿Ya la has tomado?',
//           'Recuerda tomar tus medicamentos con el almuerzo.',
//         ],
//         evening: [
//           'Es hora de tu medicación nocturna. Recuerda tomarla antes de acostarte.',
//           'No olvides tomar tus medicamentos de la noche.',
//         ],
//       },
//     };
//   }

//   getTimeOfDay() {
//     const hour = new Date().getHours();
//     if (hour >= 5 && hour < 12) return 'morning';
//     if (hour >= 12 && hour < 19) return 'afternoon';
//     return 'evening';
//   }

//   getRandomMessage(category, subcategory = null) {
//     let messages;
//     if (subcategory) {
//       messages = this.messages[category][subcategory];
//     } else {
//       if (typeof this.messages[category] === 'object' && !Array.isArray(this.messages[category])) {
//         // Si la categoría tiene subcategorías basadas en hora del día
//         const timeOfDay = this.getTimeOfDay();
//         messages = this.messages[category][timeOfDay];
//       } else {
//         messages = this.messages[category];
//       }
//     }
//     const randomIndex = Math.floor(Math.random() * messages.length);
//     return messages[randomIndex];
//   }

//   async generateGreeting() {
//     const timeOfDay = this.getTimeOfDay();
//     const message = this.getRandomMessage('greetings', timeOfDay);
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   async generateWellnessCheck() {
//     const message = this.getRandomMessage('wellness');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   async generateMotivationalMessage() {
//     const message = this.getRandomMessage('motivation');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   async generateHealthTip() {
//     const message = this.getRandomMessage('health');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   async generateMedicationReminder() {
//     const message = this.getRandomMessage('medication');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   async generateReengagementMessage() {
//     const message = this.getRandomMessage('reengagement');
//     const audioUrl = await ttsService.generateSpeech(message);
//     return { message, audioUrl };
//   }

//   // Método para generar mensajes según la hora del día
//   async generateTimeBasedMessage() {
//     const hour = new Date().getHours();
//     let type;

//     // Horarios inteligentes para medicación
//     if (hour >= 7 && hour <= 9) {
//       type = 'medication'; // Medicación de la mañana
//     } else if (hour >= 12 && hour <= 14) {
//       type = 'medication'; // Medicación del mediodía
//     } else if (hour >= 19 && hour <= 21) {
//       type = 'medication'; // Medicación de la noche
//     } else {
//       // Si no es hora de medicación, enviar otro tipo de mensaje
//       const types = ['wellness', 'motivation', 'health'];
//       type = types[Math.floor(Math.random() * types.length)];
//     }

//     let response;
//     switch (type) {
//       case 'medication':
//         response = await this.generateMedicationReminder();
//         break;
//       case 'wellness':
//         response = await this.generateWellnessCheck();
//         break;
//       case 'motivation':
//         response = await this.generateMotivationalMessage();
//         break;
//       case 'health':
//         response = await this.generateHealthTip();
//         break;
//       default:
//         response = await this.generateWellnessCheck();
//     }

//     return response;
//   }
// }

// export const proactiveAgentService = new ProactiveAgentService();
