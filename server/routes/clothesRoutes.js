import express from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import {
  uploadCloth,
  getClothes,
  updateCloth,
  deleteCloth
} from '../controllers/clothesController.js';
const router = express.Router();

// Apply auth middleware to all routes in this file
router.use(requireAuth);

// AI-powered endpoint — rate limited to prevent abuse and excessive Gemini costs
router.post('/upload', aiRateLimiter, uploadMiddleware, uploadCloth);
router.get('/', getClothes);
router.patch('/:id', updateCloth);
router.delete('/:id', deleteCloth);

export default router;

