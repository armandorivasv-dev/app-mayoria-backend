import express from 'express';
import { getProactiveMessage } from '../controllers/proactiveAgent.controller.js';

const router = express.Router();

router.get('/', getProactiveMessage);

export default router;
