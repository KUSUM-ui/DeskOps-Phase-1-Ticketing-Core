
import { app, createApp } from './app.js';
import type { RequestHandler } from 'express';

const demoMode =
  process.env.DEMO_MODE === 'true' &&
  process.env.NODE_ENV !== 'production';

const demoAuth: RequestHandler = (req, res, next) => {
  if (!demoMode) {
    return res.status(403).json({
      message: 'Demo mode is disabled',
    });
  }

  const userId = process.env.DEMO_USER_ID;
  const organisationId = process.env.DEMO_ORGANISATION_ID;

  if (!userId || !organisationId) {
    return res.status(500).json({
      message: 'Demo environment is not configured',
    });
  }

  req.user = {
    id: userId,
    organisationId,
    role: 'RESIDENT',
  };

  next();
};

const serverApp = demoMode
  ? createApp(demoAuth)
  : app;

const port = Number(process.env.PORT) || 3000;

serverApp.listen(port, '0.0.0.0', () => {
  console.log(
    `Server running on port ${port} (${demoMode ? 'DEMO MODE' : 'normal mode'})`
  );
});
