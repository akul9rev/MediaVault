import { rateLimit } from 'express-rate-limit';
import { Router } from 'express';
import { getWalletBalance, getTransactionHistory } from '../controllers/wallet.controller.js';
import protect from '../middleware/authentication/auth.js';

const router = Router();
const routeLimit = rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Retry in a minute.' },
});

// Protect all wallet endpoints
// Run the request budget before authentication on every route.

// Endpoint paths matching GET /api/v1/wallet and GET /api/v1/wallet/transactions
router.get('/', routeLimit, protect, getWalletBalance);
router.get('/transactions', routeLimit, protect, getTransactionHistory);

export default router;
