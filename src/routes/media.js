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
// Run the request budget before authentication on every route.

router.post('/upload', routeLimit, protect, upload.single('image'), uploadMediaRules, validate, uploadMedia);
router.get('/', routeLimit, protect, getMediaFeed);

// CRITICAL: Declare '/purchased' route BEFORE '/:id' to avoid route conflict parsing
router.get('/purchased', routeLimit, protect, getPurchasedMedia);

router.get('/:id', routeLimit, protect, getMediaDetails);
router.post('/:id/unlock', routeLimit, protect, unlockMedia);
router.get('/:id/original', routeLimit, protect, getOriginalMedia);
router.delete('/:id', routeLimit, protect, deleteMedia);

export default router;
