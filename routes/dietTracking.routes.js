import express from 'express';
import {
  countAllFoods,
  getRecent5Foods,
} from '../controllers/dietTracking.controller.js';

const router = express.Router();

router.get('/count', countAllFoods);
router.get('/recent5', getRecent5Foods);

export default router;
