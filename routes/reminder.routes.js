import express from 'express';
import { processMessageForReminders, getSessionReminders } from '../controllers/reminder.controller.js';

const router = express.Router();

router.post('/process', processMessageForReminders);
router.get('/session/:sessionId', getSessionReminders);

export default router;
