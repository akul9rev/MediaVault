import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import Route Handlers
import authRouter from './routes/auth.js';
import mediaRouter from './routes/media.js';
import walletRouter from './routes/wallet.js';
import usersRouter from './routes/users.js';

// Import Custom Middlewares & Utils
import errorHandler from './middleware/error/errorHandler.js';
import AppError from './utils/AppError.js';

dotenv.config();

const app = express();

app.get('/health', (req, res) => {
  console.log('Health endpoint hit');
  res.json({
    status: 'ok'
  });
});

// 1. Configure Global Middlewares
app.use(cors({
  origin: (process.env.ALLOWED_ORIGIN || '').split(',').map(value => value.trim()).filter(value => value && value !== '*')
}));

// HTTP Request Logger
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Body Parsers
// Per-process limits. Configure Express trust proxy only for verified ingress hops.
function limitRequests(req, res, next) {
  if (req.method === 'OPTIONS' || req.path === '/health') return next();
  const now = Date.now();
  const sensitive = /(?:^|\/)(?:login|register|signup|signin|forgot-password|reset-password)\/?$/i.test(req.path);
  const key = (sensitive ? 'auth:' : 'api:') + (req.ip || req.socket.remoteAddress);
  const store = requestWindows;
  if (now >= sweepAt) {
    for (const [id, entry] of store) if (entry.until <= now) store.delete(id);
    sweepAt = now + 10000;
  }
  let row = store.get(key);
  if (!row || row.until <= now) {
    if (!row && store.size >= 20000) {
      return res.status(429).set('Retry-After', '10').json({ error: 'Please retry later.' });
    }
    row = { used: 0, until: now + 60000 };
    store.set(key, row);
  }
  if (++row.used > (sensitive ? 15 : 240)) {
    return res.status(429).set('Retry-After', String(Math.ceil((row.until - now) / 1000)))
      .json({ error: 'Too many requests. Please retry later.' });
  }
  return next();
}
const requestWindows = new Map();
let sweepAt = 0;
app.disable('x-powered-by');
app.use('/api', limitRequests);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Configure API Routes under /api/v1/
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/media', mediaRouter);
app.use('/api/v1/wallet', walletRouter);
app.use('/api/v1/users', usersRouter);

// 3. Fallback Route Not Found Handler
app.all('*', (req, res, next) => {
  next(new AppError(`Cannot find endpoint ${req.originalUrl} on this server.`, 404));
});

// 4. Centralized Global Error Handler Middleware
app.use(errorHandler);

export default app;
