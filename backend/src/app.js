import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';

import { notFoundHandler, errorHandler } from './middleware/error.middleware.js';

import userRoutes from './routes/user.routes.js';
import commentsRouter from './routes/comment.routes.js';
import artistRouter from './routes/artist.routes.js';
import adminRouter from './routes/admin.routes.js';
import trackRouter from './routes/track.routes.js';
import router from './routes/index.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true, // required so the refresh-token cookie is sent/received
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.nodeEnv === 'development' ? 'dev' : 'combined'));
  }

  app.get('/', (req, res) => {
    res.json({ success: true, message: 'v1drop API is running' });
  });

  app.get('/health', (req, res) => res.json({ success: true, status: 'ok', env: env.nodeEnv }));
  app.use('/api', router);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}