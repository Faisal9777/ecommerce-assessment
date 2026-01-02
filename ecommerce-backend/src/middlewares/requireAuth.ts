import type { RequestHandler } from 'express';
import { verifyAccessToken } from '../shared/auth.js';
import { HttpError } from '../shared/errorHandler.js';

declare global {
  namespace Express {
    interface Request {
      auth?: { userId: string; role: 'USER' | 'ADMIN' };
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const hdr = req.header('authorization') || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : '';
  if (!token) return next(new HttpError(401, 'Missing Authorization header'));
  const payload = verifyAccessToken(token);
  req.auth = { userId: payload.sub, role: payload.role };
  next();
};

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.auth?.role !== 'ADMIN') return next(new HttpError(403, 'Admin only'));
  next();
};
