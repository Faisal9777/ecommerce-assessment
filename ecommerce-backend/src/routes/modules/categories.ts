import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { CategoryService } from '../../services/CategoryService.js';

export const categoriesRouter = Router();
const svc = new CategoryService();

/**
 * @openapi
 * /categories/tree:
 *   get:
 *     summary: Get category tree (cached in Redis)
 */
categoriesRouter.get('/tree', asyncHandler(async (_req, res) => {
  res.json(await svc.getTreeCached());
}));
