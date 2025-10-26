import express from 'express';
import {
  processMessageForReminders,
  getSessionReminders,
  countAllReminders,
  getRecent5Reminders,
} from '../controllers/reminder.controller.js';

const router = express.Router();

router.post('/process', processMessageForReminders);
router.get('/session/:sessionId', getSessionReminders);
router.get('/count', countAllReminders);
router.get('/recent5', getRecent5Reminders);

export default router;
