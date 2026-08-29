import express from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { getWeather } from '../controllers/weatherController.js';

const router = express.Router();

router.use(requireAuth);
router.get('/', getWeather);

export default router;
