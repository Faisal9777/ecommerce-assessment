import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';

import { logger } from './shared/logger.js';
import { errorHandler } from './shared/errorHandler.js';
import { apiRouter } from './routes/index.js';
import { stripeWebhookRouter } from './routes/webhooks/stripeWebhook.js';
import { bkashWebhookRouter } from './routes/webhooks/bkashWebhook.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
  app.use(pinoHttp({ logger }));

  // IMPORTANT: Stripe webhook needs raw body for signature verification.
  // So we mount the Stripe webhook route with express.raw BEFORE express.json.
  app.use('/api/webhooks/stripe', stripeWebhookRouter);

  // bKash callback can be urlencoded or query params; we allow both
  app.use('/api/webhooks/bkash', bkashWebhookRouter);

  app.use(express.json({ limit: '1mb' }));

  const swaggerSpec = swaggerJSDoc({
    definition: {
      openapi: '3.0.0',
      info: { title: 'E-commerce API', version: '1.0.0' },
      servers: [{ url: '/api' }],
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
        }
      }
    },
    apis: ['./src/routes/**/*.ts']
  });

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use('/api', apiRouter);

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use(errorHandler);
  return app;
}
