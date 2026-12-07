import express from 'express';
import { RequestHandler } from 'express';
import { authenticate } from './middleware/authenticate.js';
import { createTicketRouter } from './routes/tickets.js';
import emailWebhookRouter from './routes/email-webhook.js';
import demoRouter from './routes/demo.js';

export function createApp(
  authMiddleware: RequestHandler = authenticate
) {
  const app = express();

  app.use(express.json());
  app.use((req, res, next) => {
  const allowedOrigin = process.env.CLIENT_ORIGIN;
  const requestOrigin = req.headers.origin;

  if (allowedOrigin && requestOrigin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Vary', 'Origin');
    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET, POST, PATCH, OPTIONS'
    );
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization'
    );
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

  app.get('/health', (_req, res) => res.send('OK'));

  app.use('/webhooks', emailWebhookRouter);
  app.use('/demo', demoRouter);
  app.use('/tickets', createTicketRouter(authMiddleware));

  return app;
}

export const app = createApp();
