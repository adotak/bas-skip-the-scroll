import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { healthRouter } from './routes/health';
import { sessionsRouter } from './routes/sessions';

dotenv.config();

export const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors(allowedOrigins.length > 0 ? { origin: allowedOrigins } : undefined));
app.use(express.json());

// API v1 routes
app.use('/v1', healthRouter);
app.use('/v1', sessionsRouter);

// Root ping
app.get('/', (_req, res) => {
  res.json({ name: 'Skip the Scroll API', version: '1.0.0' });
});

// Malformed or oversized bodies: answer in JSON rather than Express's HTML error page.
app.use((err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err);
  const status = err.status && err.status < 500 ? err.status : 500;
  if (status === 500) console.error('[API] Unhandled error:', err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong.' : 'Invalid request body.' });
});
