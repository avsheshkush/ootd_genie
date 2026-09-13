import express from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { getDashboardStats, logWear } from '../controllers/analyticsController.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', getDashboardStats);
router.post('/wear', logWear);

export default router;
