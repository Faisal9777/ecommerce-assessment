import { prisma } from '../shared/prisma.js';
import { HttpError } from '../shared/errorHandler.js';

export class ProductService {
  async list() {
    return prisma.product.findMany({ where: { status: 'ACTIVE' }, orderBy: { createdAt: 'desc' } });
  }

  async get(id: string) {
    const p = await prisma.product.findUnique({ where: { id } });
    if (!p || p.status !== 'ACTIVE') throw new HttpError(404, 'Product not found');
    return p;
  }

  async adminCreate(data: {
    name: string; sku: string; description?: string; price: number; stock: number; status?: 'ACTIVE' | 'INACTIVE'; categoryId?: string | null
  }) {
    return prisma.product.create({ data: { ...data, status: data.status ?? 'ACTIVE' } });
  }

  async adminUpdate(id: string, data: Partial<{ name: string; description: string; price: number; stock: number; status: 'ACTIVE'|'INACTIVE'; categoryId: string | null }>) {
    try {
      return await prisma.product.update({ where: { id }, data });
    } catch {
      throw new HttpError(404, 'Product not found');
    }
  }

  async adminDelete(id: string) {
    try {
      await prisma.product.delete({ where: { id } });
      return { ok: true };
    } catch {
      throw new HttpError(404, 'Product not found');
    }
  }

  /**
   * Safely reduce stock after successful payment.
   * Uses a DB transaction and conditional updates to prevent overselling.
   */
  async reduceStockAtomic(items: Array<{ productId: string; quantity: number }>) {
    return prisma.$transaction(async (tx) => {
      for (const it of items) {
        const updated = await tx.product.updateMany({
          where: { id: it.productId, stock: { gte: it.quantity } },
          data: { stock: { decrement: it.quantity } },
        });
        if (updated.count !== 1) throw new HttpError(409, 'Insufficient stock for one or more items');
      }
    });
  }
}
