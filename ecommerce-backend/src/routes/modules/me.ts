import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import { PaymentService } from '../../services/PaymentService.js';
import { OrderService } from '../../services/OrderService.js';
import { prisma } from '../../shared/prisma.js';

export const meRouter = Router();
const pay = new PaymentService();
const orders = new OrderService();

meRouter.use(requireAuth);

meRouter.get('/', asyncHandler(async (req, res) => {
  const me = await prisma.user.findUnique({ where: { id: req.auth!.userId }, select: { id: true, email: true, name: true, role: true } });
  res.json(me);
}));

meRouter.get('/orders', asyncHandler(async (req, res) => {
  res.json(await orders.listMyOrders(req.auth!.userId));
}));

meRouter.get('/payments', asyncHandler(async (req, res) => {
  res.json(await pay.listMyPayments(req.auth!.userId));
}));
