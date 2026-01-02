import type { ErrorRequestHandler } from 'express';
import { logger } from './logger.js';

export class HttpError extends Error {
  status: number;
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err?.status ?? 500;
  const message = err?.message ?? 'Internal Server Error';
  if (status >= 500) logger.error({ err }, 'unhandled error');
  res.status(status).json({ error: message, details: err?.details });
};
