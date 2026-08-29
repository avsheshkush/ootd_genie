import express from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import {
  uploadCloth,
  getClothes,
  updateCloth,
  deleteCloth
} from '../controllers/clothesController.js';

const router = express.Router();

// Apply auth middleware to all routes in this file
router.use(requireAuth);

router.post('/upload', uploadMiddleware, uploadCloth);
router.get('/', getClothes);
router.patch('/:id', updateCloth);
router.delete('/:id', deleteCloth);

export default router;
