import express from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { generateOutfit, saveOutfit, getSavedOutfits, toggleFavoriteOutfit, deleteOutfit } from '../controllers/outfitController.js';

const router = express.Router();

router.use(requireAuth);

// AI-powered endpoint — rate limited to prevent abuse and excessive Gemini costs
router.post('/generate', aiRateLimiter, generateOutfit);
router.post(['/', '/save'], saveOutfit);
router.get('/', getSavedOutfits);
router.patch('/:id/favorite', toggleFavoriteOutfit);
router.delete('/:id', deleteOutfit);

export default router;

