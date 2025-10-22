import * as dotenv from 'dotenv';
dotenv.config({ path: './.env' });
import { ChatOpenAI } from '@langchain/openai';

async function testLangChainOpenAI() {
  try {
    console.log('Iniciando prueba con LangChain y OpenAI...');
    console.log('API Key definida:', !!process.env.OPENAI_API_KEY);

    const model = new ChatOpenAI({
      modelName: 'gpt-3.5-turbo', // Modelo más común y accesible
      openAIApiKey: process.env.OPENAI_API_KEY,
      temperature: 0.7,
    });

    console.log('Enviando solicitud a OpenAI a través de LangChain...');
    const response = await model.invoke('¿Qué es una pensión básica solidaria?');

    console.log('Respuesta recibida:');
    console.log(response);
  } catch (error) {
    console.error('Error al usar LangChain con OpenAI:');
    console.error(error);
  }
}

// Ejecutar la función
testLangChainOpenAI();

// import { ChatOpenAI } from '@langchain/openai';

// const model = new ChatOpenAI({
//   model: 'gpt-4.1',
//   apiKey: 'your-api-key',
// });

// const response = await model.invoke('Why do parrots talk?');
