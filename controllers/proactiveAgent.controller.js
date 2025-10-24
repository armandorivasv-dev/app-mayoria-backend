import { ProactiveAgentService } from '../services/proactiveAgent.service.js';

export const getProactiveMessage = async (req, res) => {
  try {
    const { type = 'greeting', userId = null } = req.query;

    let response;
    switch (type) {
      case 'greeting':
        response = await ProactiveAgentService.generateGreeting(userId);
        break;
      case 'wellness':
        response = await ProactiveAgentService.generateWellnessCheck(userId);
        break;
      case 'motivation':
        response = await ProactiveAgentService.generateMotivationalMessage(userId);
        break;
      case 'health':
        response = await ProactiveAgentService.generateHealthTip(userId);
        break;
      case 'medication':
        response = await ProactiveAgentService.generateMedicationReminder(userId);
        break;
      case 'reengagement':
        response = await ProactiveAgentService.generateReengagementMessage(userId);
        break;
      case 'timeBased':
        response = await ProactiveAgentService.generateTimeBasedMessage(userId);
        break;
      default:
        response = await ProactiveAgentService.generateGreeting(userId);
    }

    res.json(response);
  } catch (error) {
    console.error('Error generando mensaje proactivo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

////BEFORE CONTAXT PERSISTENT
// //import { proactiveAgentService } from '../services/proactiveAgent.service.js';
// import { ProactiveAgentService } from '../services/proactiveAgent.service.js';

// export const getProactiveMessage = async (req, res) => {
//   try {
//     const { type = 'greeting' } = req.query;

//     let response;
//     switch (type) {
//       case 'greeting':
//         response = await ProactiveAgentService.generateGreeting();
//         break;
//       case 'wellness':
//         response = await ProactiveAgentService.generateWellnessCheck();
//         break;
//       case 'motivation':
//         response = await ProactiveAgentService.generateMotivationalMessage();
//         break;
//       case 'health':
//         response = await ProactiveAgentService.generateHealthTip();
//         break;
//       case 'medication':
//         response = await ProactiveAgentService.generateMedicationReminder();
//         break;
//       case 'reengagement':
//         response = await ProactiveAgentService.generateReengagementMessage();
//         break;
//       case 'timeBased':
//         response = await ProactiveAgentService.generateTimeBasedMessage();
//         break;
//       default:
//         response = await ProactiveAgentService.generateGreeting();
//     }

//     res.json(response);
//   } catch (error) {
//     console.error('Error generando mensaje proactivo:', error);
//     res.status(500).json({ error: 'Error interno del servidor' });
//   }
// };
