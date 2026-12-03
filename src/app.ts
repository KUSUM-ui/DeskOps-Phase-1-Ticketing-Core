import express from 'express';
import { RequestHandler } from 'express';
import { authenticate } from './middleware/authenticate.js';
import { createTicketRouter } from './routes/tickets.js';

export function createApp(
  authMiddleware: RequestHandler = authenticate
) {
  const app = express();

  app.use(express.json());

  app.get('/health', (req, res) => res.send('OK'));

  app.use('/tickets', createTicketRouter(authMiddleware));

  return app;
}

export const app = createApp();