import { rateLimit } from 'express-rate-limit';
import { Router } from 'express';
import { 
  uploadMedia, 
  getMediaFeed, 
  getMediaDetails, 
  unlockMedia, 
  getOriginalMedia,
  getPurchasedMedia,
  deleteMedia
} from '../controllers/media.controller.js';
import protect from '../middleware/authentication/auth.js';
import upload from '../config/multer.js';
import { uploadMediaRules } from '../validations/media.validation.js';
import validate from '../middleware/validation/validate.js';

const router = Router();
const routeLimit = rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Retry in a minute.' },
});

// Protect all media endpoints via JWT verification middleware
router.use(protect);

router.post('/upload', routeLimit, upload.single('image'), uploadMediaRules, validate, uploadMedia);
router.get('/', routeLimit, getMediaFeed);

// CRITICAL: Declare '/purchased' route BEFORE '/:id' to avoid route conflict parsing
router.get('/purchased', routeLimit, getPurchasedMedia);

router.get('/:id', routeLimit, getMediaDetails);
router.post('/:id/unlock', routeLimit, unlockMedia);
router.get('/:id/original', routeLimit, getOriginalMedia);
router.delete('/:id', routeLimit, deleteMedia);

export default router;
