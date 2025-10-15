import { proactiveAgentService } from '../services/proactiveAgent.service.js';

export const getProactiveMessage = async (req, res) => {
  try {
    const { type = 'greeting' } = req.query;

    let response;
    switch (type) {
      case 'greeting':
        response = await proactiveAgentService.generateGreeting();
        break;
      case 'wellness':
        response = await proactiveAgentService.generateWellnessCheck();
        break;
      case 'motivation':
        response = await proactiveAgentService.generateMotivationalMessage();
        break;
      case 'health':
        response = await proactiveAgentService.generateHealthTip();
        break;
      case 'medication':
        response = await proactiveAgentService.generateMedicationReminder();
        break;
      case 'reengagement':
        response = await proactiveAgentService.generateReengagementMessage();
        break;
      case 'timeBased':
        response = await proactiveAgentService.generateTimeBasedMessage();
        break;
      default:
        response = await proactiveAgentService.generateGreeting();
    }

    res.json(response);
  } catch (error) {
    console.error('Error generando mensaje proactivo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
