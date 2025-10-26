import express from 'express';
import sessionRoutes from './session.routes.js';
import messageRoutes from './message.routes.js';
import chatRoutes from './chat.routes.js';
import authRoutes from './auth.routes.js';
import { executeQuery } from '../config/database.js';
import ttsRoutes from './tts.routes.js';
import proactiveAgentRoutes from './proactiveAgent.routes.js';
import reminderRoutes from './reminder.routes.js';
import dietTrackingRoutes from './dietTracking.routes.js';
import healthMetricsRoutes from './healthMetrics.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/sessions', sessionRoutes);
router.use('/messages', messageRoutes);
router.use('/chat', chatRoutes);
router.use('/tts', ttsRoutes);
router.use('/proactive-agent', proactiveAgentRoutes);
router.use('/reminders', reminderRoutes);
router.use('/diet-tracking', dietTrackingRoutes);
router.use('/health-metrics', healthMetricsRoutes);

router.get('/health', async (req, res) => {
  try {
    // Prueba simple de conexión a la BD
    await executeQuery('SELECT 1');
    res.status(200).json({ status: 'OK', message: 'Server and database are healthy' });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(500).json({ status: 'ERROR', message: 'Database connection failed' });
  }
});

export default router;
