import { rateLimit } from 'express-rate-limit';
import { Router } from 'express';
import { registerUser, loginUser, getMe } from '../controllers/auth.controller.js';
import protect from '../middleware/authentication/auth.js';
import { registerRules, loginRules } from '../validations/auth.validation.js';
import validate from '../middleware/validation/validate.js';

const router = Router();
const routeLimit = rateLimit({
  windowMs: 60_000,
  limit: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Retry in a minute.' },
});

// Public routes with validation schemas attached
router.post('/register', routeLimit, registerRules, validate, registerUser);
router.post('/login', routeLimit, loginRules, validate, loginUser);

// Protected routes
router.get('/me', routeLimit, protect, getMe);

export default router;
