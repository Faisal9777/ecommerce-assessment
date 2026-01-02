import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { requireAuth, requireAdmin } from '../../middlewares/requireAuth.js';
import { ProductService } from '../../services/ProductService.js';

export const adminProductsRouter = Router();
const svc = new ProductService();

adminProductsRouter.use(requireAuth, requireAdmin);

/**
 * @openapi
 * /admin/products:
 *   post:
 *     summary: Admin create product
 *     security:
 *       - bearerAuth: []
 */
adminProductsRouter.post('/', asyncHandler(async (req, res) => {
  const body = z.object({
    name: z.string().min(1),
    sku: z.string().min(1),
    description: z.string().optional(),
    price: z.number().int().nonnegative(),
    stock: z.number().int().nonnegative(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
    categoryId: z.string().nullable().optional(),
  }).parse(req.body);

  res.json(await svc.adminCreate(body));
}));

adminProductsRouter.put('/:id', asyncHandler(async (req, res) => {
  const body = z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    price: z.number().int().nonnegative().optional(),
    stock: z.number().int().nonnegative().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
    categoryId: z.string().nullable().optional(),
  }).parse(req.body);

  res.json(await svc.adminUpdate(req.params.id, body));
}));

adminProductsRouter.delete('/:id', asyncHandler(async (req, res) => {
  res.json(await svc.adminDelete(req.params.id));
}));
