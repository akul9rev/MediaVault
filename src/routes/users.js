import { rateLimit } from 'express-rate-limit';
import { Router } from 'express';
import { getUserProfile } from '../controllers/users.controller.js';
import protect from '../middleware/authentication/auth.js';

const router = Router();
const routeLimit = rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Retry in a minute.' },
});

router.get('/:id', routeLimit, protect, getUserProfile);

export default router;
