import { TTSService } from './tts.service.js';

export class ProactiveAgentService {
  static messages = {
    greetings: {
      morning: ['¡Buenos días! ¿Cómo amaneciste hoy?', 'Buenos días, espero que hayas descansado bien.'],
      afternoon: ['¡Buenas tardes! ¿Cómo va tu día?', 'Buenas tardes, ¿has almorzado ya?'],
      evening: ['¡Buenas noches! ¿Cómo estuvo tu día?', 'Buenas noches, ¿necesitas algo antes de descansar?'],
    },
    wellness: [
      '¿Cómo te sientes hoy?',
      '¿Has tomado suficiente agua hoy?',
      '¿Has salido a dar un paseo hoy? El aire fresco es muy beneficioso.',
    ],
    motivation: [
      'Recuerda que cada día es una nueva oportunidad para hacer algo que te guste.',
      'La edad es solo un número, lo importante es cómo te sientes.',
      'Nunca es tarde para aprender algo nuevo.',
    ],
    health: {
      morning: [
        'Recuerda tomar tus medicamentos del desayuno.',
        'Es importante desayunar algo nutritivo para comenzar bien el día.',
      ],
      afternoon: [
        'Recuerda tomar tus medicamentos del almuerzo.',
        'Una siesta corta después del almuerzo puede ser beneficiosa.',
      ],
      evening: [
        'Recuerda tomar tus medicamentos de la noche.',
        'Trata de cenar al menos 2 horas antes de acostarte para un mejor descanso.',
      ],
    },
    reengagement: [
      '¿Hay algo en lo que pueda ayudarte hoy?',
      'Estoy aquí para asistirte, ¿necesitas información sobre algún tema?',
      '¿Te gustaría que conversemos sobre algo en particular?',
    ],
    medication: {
      morning: [
        'Es hora de tomar tu medicación de la mañana. ¿Necesitas que te recuerde cuáles son?',
        'Buenos días, no olvides tomar tus medicamentos del desayuno.',
      ],
      afternoon: [
        'Es momento de tu medicación del mediodía. ¿Ya la has tomado?',
        'Recuerda tomar tus medicamentos con el almuerzo.',
      ],
      evening: [
        'Es hora de tu medicación nocturna. Recuerda tomarla antes de acostarte.',
        'No olvides tomar tus medicamentos de la noche.',
      ],
    },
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
        // Si la categoría tiene subcategorías basadas en hora del día
        const timeOfDay = this.getTimeOfDay();
        messages = this.messages[category][timeOfDay];
      } else {
        messages = this.messages[category];
      }
    }
    const randomIndex = Math.floor(Math.random() * messages.length);
    return messages[randomIndex];
  }

  static async generateGreeting() {
    const timeOfDay = this.getTimeOfDay();
    const message = this.getRandomMessage('greetings', timeOfDay);
    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateWellnessCheck() {
    const message = this.getRandomMessage('wellness');
    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateMotivationalMessage() {
    const message = this.getRandomMessage('motivation');
    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateHealthTip() {
    const message = this.getRandomMessage('health');
    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateMedicationReminder() {
    const message = this.getRandomMessage('medication');
    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateReengagementMessage() {
    const message = this.getRandomMessage('reengagement');
    const audioUrl = await TTSService.generateSpeech(message);
    return { message, audioUrl };
  }

  static async generateTimeBasedMessage() {
    const hour = new Date().getHours();
    let type;

    // Horarios inteligentes para medicación
    if (hour >= 7 && hour <= 9) {
      type = 'medication'; // Medicación de la mañana
    } else if (hour >= 12 && hour <= 14) {
      type = 'medication'; // Medicación del mediodía
    } else if (hour >= 19 && hour <= 21) {
      type = 'medication'; // Medicación de la noche
    } else {
      // Si no es hora de medicación, enviar otro tipo de mensaje
      const types = ['wellness', 'motivation', 'health'];
      type = types[Math.floor(Math.random() * types.length)];
    }

    let response;
    switch (type) {
      case 'medication':
        response = await this.generateMedicationReminder();
        break;
      case 'wellness':
        response = await this.generateWellnessCheck();
        break;
      case 'motivation':
        response = await this.generateMotivationalMessage();
        break;
      case 'health':
        response = await this.generateHealthTip();
        break;
      default:
        response = await this.generateWellnessCheck();
    }

    return response;
  }
}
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
