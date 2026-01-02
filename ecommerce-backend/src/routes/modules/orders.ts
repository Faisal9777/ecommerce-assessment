import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import { OrderService } from '../../services/OrderService.js';
import { PaymentService } from '../../services/PaymentService.js';

export const ordersRouter = Router();
const svc = new OrderService();
const pay = new PaymentService();

ordersRouter.use(requireAuth);

/**
 * @openapi
 * /orders:
 *   post:
 *     summary: Create order
 *     security:
 *       - bearerAuth: []
 */
ordersRouter.post('/', asyncHandler(async (req, res) => {
  const body = z.object({
    items: z.array(z.object({
      productId: z.string(),
      quantity: z.number().int().positive(),
    })).min(1),
  }).parse(req.body);

  res.json(await svc.createOrder(req.auth!.userId, body.items));
}));

/**
 * @openapi
 * /orders:
 *   get:
 *     summary: List my orders
 *     security:
 *       - bearerAuth: []
 */
ordersRouter.get('/', asyncHandler(async (req, res) => {
  res.json(await svc.listMyOrders(req.auth!.userId));
}));

ordersRouter.get('/:id', asyncHandler(async (req, res) => {
  res.json(await svc.getMyOrder(req.auth!.userId, req.params.id));
}));

/**
 * @openapi
 * /orders/{id}/checkout:
 *   post:
 *     summary: Initiate checkout with provider
 *     security:
 *       - bearerAuth: []
 */
ordersRouter.post('/:id/checkout', asyncHandler(async (req, res) => {
  const body = z.object({ provider: z.enum(['STRIPE', 'BKASH']) }).parse(req.body);
  res.json(await pay.startPayment(req.auth!.userId, req.params.id, body.provider));
}));
