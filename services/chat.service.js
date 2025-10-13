import { pipeline } from '@xenova/transformers';
import fs from 'fs/promises';
import path from 'path';
import { HybridSearcherService } from '../services/hybridSearcher.service.js';

// Configs (migrar de frontend)
const CHAT_APP_CONFIG = {
  KNOWLEDGE_PATH: path.resolve(process.cwd(), 'knowledge/knowledge.json'),
  VECTORS_PATH: path.resolve(process.cwd(), 'knowledge/vectors.json'),
  MODEL_NAME: 'Xenova/all-MiniLM-L6-v2',
};

const CHAT_SEARCH_CONFIG = {
  SIMILARITY_THRESHOLD: 0.5,
  SEARCH_PRIORITIES: {
    PRICE_QUERY: ['price'],
    DEFAULT: ['item', 'general'],
  },
  WEIGHTS: {
    SEMANTIC: 0.6,
    KEYWORD: 0.4,
  },
};

const PRICE_INTENT_KEYWORDS = ['precio', 'precios', 'vale', 'valor', 'valores', 'costo', 'costos', 'cuesta'];

const CHAT_MESSAGES_CONFIG = {
  FALLBACK: 'Lo siento, su pregunta no se encuentra en nuestra base de conocimientos...',
};

class ChatService {
  static instance = null;

  static async getInstance() {
    if (this.instance) return this.instance;

    const [embedder, knowledgeData, vectorsData] = await Promise.all([
      pipeline('feature-extraction', CHAT_APP_CONFIG.MODEL_NAME),
      fs.readFile(CHAT_APP_CONFIG.KNOWLEDGE_PATH, 'utf-8'),
      fs.readFile(CHAT_APP_CONFIG.VECTORS_PATH, 'utf-8'),
    ]);

    const knowledge = JSON.parse(knowledgeData);
    const vectors = JSON.parse(vectorsData);

    const searcher = new HybridSearcherService(embedder, knowledge, vectors);
    this.instance = { searcher };
    return this.instance;
  }

  static async processQuestion(userQuestion) {
    const { searcher } = await this.getInstance();

    const searchConfig = {
      PRICE_INTENT_KEYWORDS,
      SEARCH_PRIORITIES: CHAT_SEARCH_CONFIG.SEARCH_PRIORITIES,
      SIMILARITY_THRESHOLD: CHAT_SEARCH_CONFIG.SIMILARITY_THRESHOLD,
      WEIGHTS: CHAT_SEARCH_CONFIG.WEIGHTS,
      MESSAGES: CHAT_MESSAGES_CONFIG,
    };

    return searcher.search(userQuestion, searchConfig);
  }
}

export { ChatService };
