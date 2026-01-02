import jwt from 'jsonwebtoken';
import { HttpError } from './errorHandler.js';

export type JwtPayload = { sub: string; role: 'USER' | 'ADMIN' };

export function signAccessToken(userId: string, role: JwtPayload['role']) {
  const secret = process.env.JWT_SECRET!;
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ sub: userId, role }, secret, { expiresIn });
}

export function verifyAccessToken(token: string): JwtPayload {
  const secret = process.env.JWT_SECRET!;
  try {
    return jwt.verify(token, secret) as JwtPayload;
  } catch {
    throw new HttpError(401, 'Invalid token');
  }
}
