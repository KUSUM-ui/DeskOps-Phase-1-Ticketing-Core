
import { app, createApp } from './app.js';
import type { RequestHandler } from 'express';

const demoMode =
  process.env.DEMO_MODE === 'true' &&
  process.env.NODE_ENV !== 'production';

const demoAuth: RequestHandler = (req, res, next) => {
  if (!demoMode) {
    return res.status(403).json({ message: 'Demo mode is disabled' });
  }

  req.user = {
    id: process.env.DEMO_USER_ID!,
    organisationId: process.env.DEMO_ORGANISATION_ID!,
    role: 'RESIDENT',
  };

  next();
};

const serverApp = demoMode
  ? createApp(demoAuth)
  : app;

serverApp.listen(3000, () => {
  console.log(
    `Server running on port 3000 (${demoMode ? 'DEMO MODE' : 'normal mode'})`
  );
});
