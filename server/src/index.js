import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { healthRouter } from './routes/health.js';
import { marketsRouter } from './routes/markets.js';
import { contactRouter } from './routes/contact.js';
import { marketService } from './services/marketService.js';
import { logger } from './utils/logger.js';

const app = express();

if (env.trustProxy) {
  app.set('trust proxy', 1);
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: env.isProd
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'"]
          }
        }
      : false
  })
);

app.use(compression());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.corsOrigins.includes(origin) || !env.isProd) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept']
  })
);
app.use(express.json({ limit: '64kb' }));

// API routes
app.use('/api', apiLimiter);
app.use('/api/health', healthRouter);
app.use('/api/markets', marketsRouter);
app.use('/api/contact', contactRouter);
app.use('/api/*', notFoundHandler);

// Serve built React SPA in production
if (fs.existsSync(env.clientDistDir)) {
  app.use(express.static(env.clientDistDir, { maxAge: '1h', index: false }));
  app.get('*', (req, res) => {
    res.sendFile(path.join(env.clientDistDir, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(env.port, () => {
  logger.info(`Profnix Global API listening on http://localhost:${env.port}`, {
    env: env.nodeEnv,
    twelveDataConfigured: Boolean(env.twelveDataApiKey),
    finnhubConfigured: Boolean(env.finnhubApiKey)
  });
  marketService.start();
});

function gracefulShutdown(signal) {
  logger.info(`Received ${signal}, shutting down cleanly...`);
  marketService.stop();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
