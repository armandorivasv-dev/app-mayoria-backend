//import { ttsService } from '../services/tts.service.js';
import { TTSService } from '../services/tts.service.js';

export const generateSpeech = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'El texto es requerido' });
    }
    const audioUrl = await TTSService.generateSpeech(text);
    //const audioUrl = await ttsService.generateSpeech(text);

    res.json({ audioUrl });
  } catch (error) {
    console.error('Error en TTS:', error);
    res.status(500).json({ error: 'Error interno del servidor al generar audio' });
  }
};
