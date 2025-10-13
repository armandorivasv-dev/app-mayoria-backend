import express from 'express';
import {
  createSession,
  getSession,
  getAllSessions,
  getSessions,
  countAllSessions,
  getSessionsCountByMonth,
  updateSessionStatus,
  getRecent5Sessions,
} from '../controllers/session.controller.js';

const router = express.Router();

router.post('/', createSession);
router.get('/', getSessions);
router.get('/all', getAllSessions);
router.get('/recent5', getRecent5Sessions);
router.get('/count', countAllSessions);
router.get('/count-month', getSessionsCountByMonth);
router.get('/:sessionId', getSession);
router.patch('/:sessionId/status', updateSessionStatus);

export default router;
