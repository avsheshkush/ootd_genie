import express from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { generateOutfit, saveOutfit, getSavedOutfits, toggleFavoriteOutfit, deleteOutfit } from '../controllers/outfitController.js';

const router = express.Router();

router.use(requireAuth);

router.post('/generate', generateOutfit);
router.post(['/', '/save'], saveOutfit);
router.get('/', getSavedOutfits);
router.patch('/:id/favorite', toggleFavoriteOutfit);
router.delete('/:id', deleteOutfit);

export default router;
