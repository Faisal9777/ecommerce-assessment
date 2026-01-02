import { prisma } from '../shared/prisma.js';
import { CategoryService } from './CategoryService.js';
import { HttpError } from '../shared/errorHandler.js';

/**
 * DFS + caching requirement:
 * - Cache category tree in Redis (CategoryService).
 * - Use DFS to traverse and collect related categories, then recommend products.
 */
export class RecommendationService {
  private categoryService = new CategoryService();

  async recommendRelatedProducts(productId: string, limit = 10) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || product.status !== 'ACTIVE') throw new HttpError(404, 'Product not found');

    if (!product.categoryId) return [];

    const tree = await this.categoryService.getTreeCached();
    const node = this.categoryService.findNodeById(tree, product.categoryId);
    if (!node) return [];

    // Example rule: recommend from the same category subtree (DFS descendants)
    const catIds = this.categoryService.dfsCollectDescendantIds(node, []);
    return prisma.product.findMany({
      where: { status: 'ACTIVE', categoryId: { in: catIds }, id: { not: productId } },
      take: limit,
      orderBy: { createdAt: 'desc' }
    });
  }
}
