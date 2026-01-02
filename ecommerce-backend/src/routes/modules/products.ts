import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { ProductService } from '../../services/ProductService.js';
import { RecommendationService } from '../../services/RecommendationService.js';

export const productsRouter = Router();
const svc = new ProductService();
const rec = new RecommendationService();

/**
 * @openapi
 * /products:
 *   get:
 *     summary: List products
 */
productsRouter.get('/', asyncHandler(async (_req, res) => {
  res.json(await svc.list());
}));

/**
 * @openapi
 * /products/{id}:
 *   get:
 *     summary: Get product
 */
productsRouter.get('/:id', asyncHandler(async (req, res) => {
  res.json(await svc.get(req.params.id));
}));

/**
 * @openapi
 * /products/{id}/recommendations:
 *   get:
 *     summary: Recommend related products (DFS over cached category tree)
 */
productsRouter.get('/:id/recommendations', asyncHandler(async (req, res) => {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  res.json(await rec.recommendRelatedProducts(req.params.id, limit));
}));
