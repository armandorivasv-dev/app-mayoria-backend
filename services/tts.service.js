import axios from 'axios';

export class TTSService {
  static apiKey = process.env.ELEVENLABS_API_KEY;
  static apiUrl = 'https://api.elevenlabs.io/v1/text-to-speech';
  static voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM'; // Voz por defecto (Rachel)

  static async generateSpeech(text) {
    try {
      if (!this.apiKey) {
        throw new Error('API key de ElevenLabs no configurada');
      }

      const response = await axios({
        method: 'POST',
        url: `${this.apiUrl}/${this.voiceId}`,
        data: {
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        },
        headers: {
          Accept: 'audio/mpeg',
          'xi-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
        responseType: 'arraybuffer',
      });

      // Convertir a Base64
      const audioBase64 = Buffer.from(response.data).toString('base64');
      return `data:audio/mp3;base64,${audioBase64}`;
    } catch (error) {
      console.error('Error generando audio:', error);
      throw new Error(`Error al generar audio con ElevenLabs: ${error.message}`);
    }
  }
}
// import axios from 'axios';

// class TTSService {
//   constructor() {
//     this.apiKey = process.env.ELEVENLABS_API_KEY;
//     this.apiUrl = 'https://api.elevenlabs.io/v1/text-to-speech';
//     this.voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM'; // Voz por defecto (Rachel)
//   }

//   async generateSpeech(text) {
//     try {
//       if (!this.apiKey) {
//         throw new Error('API key de ElevenLabs no configurada');
//       }

//       const response = await axios({
//         method: 'POST',
//         url: `${this.apiUrl}/${this.voiceId}`,
//         data: {
//           text,
//           model_id: 'eleven_multilingual_v2',
//           voice_settings: {
//             stability: 0.5,
//             similarity_boost: 0.75,
//           },
//         },
//         headers: {
//           Accept: 'audio/mpeg',
//           'xi-api-key': this.apiKey,
//           'Content-Type': 'application/json',
//         },
//         responseType: 'arraybuffer',
//       });

//       // Convertir a Base64
//       const audioBase64 = Buffer.from(response.data).toString('base64');
//       return `data:audio/mp3;base64,${audioBase64}`;
//     } catch (error) {
//       console.error('Error generando audio:', error);
//       throw new Error(`Error al generar audio con ElevenLabs: ${error.message}`);
//     }
//   }
// }

// export const ttsService = new TTSService();
