import express from 'express';
import {
  countAllSymptoms,
  getRecent5Symptoms,
} from '../controllers/healthMetrics.controller.js';

const router = express.Router();

router.get('/count', countAllSymptoms);
router.get('/recent5', getRecent5Symptoms);

export default router;
