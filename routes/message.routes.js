import express from 'express';
import {
  createMessage,
  getMessagesBySession,
  getMessages,
  getAllMessages,
  countAllMessages,
  getMessagesCountByMonth,
  getRecent5Messages,
} from '../controllers/message.controller.js';

const router = express.Router();

router.post('/', createMessage);
router.get('/', getMessages);
router.get('/all', getAllMessages);
router.get('/recent5', getRecent5Messages);
router.get('/count', countAllMessages);
router.get('/count-month', getMessagesCountByMonth);
router.get('/session/:sessionId', getMessagesBySession);

export default router;
