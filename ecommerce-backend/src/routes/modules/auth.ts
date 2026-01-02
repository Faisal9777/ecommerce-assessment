import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { AuthService } from '../../services/AuthService.js';

export const authRouter = Router();
const svc = new AuthService();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *               name: { type: string }
 *     responses:
 *       200:
 *         description: Created
 */
authRouter.post('/register', asyncHandler(async (req, res) => {
  const body = z.object({
    email: z.string().email(),
    password: z.string().min(8),
    name: z.string().min(1).optional(),
  }).parse(req.body);

  const out = await svc.register(body.email, body.password, body.name);
  res.json(out);
}));

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Login
 */
authRouter.post('/login', asyncHandler(async (req, res) => {
  const body = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }).parse(req.body);

  const out = await svc.login(body.email, body.password);
  res.json(out);
}));
