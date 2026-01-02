import { prisma } from '../shared/prisma.js';
import { HttpError } from '../shared/errorHandler.js';
import { Order as OrderDomain } from '../domain/Order.js';

export class OrderService {
  async createOrder(userId: string, items: Array<{ productId: string; quantity: number }>) {
    if (!items.length) throw new HttpError(400, 'No items');

    // Fetch products and validate
    const productIds = items.map(i => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds }, status: 'ACTIVE' } });
    if (products.length !== productIds.length) throw new HttpError(400, 'Invalid products');

    // Deterministic total calc using snapshot prices
    const lineItems = items.map(it => {
      const p = products.find(x => x.id === it.productId)!;
      if (it.quantity <= 0) throw new HttpError(400, 'Invalid quantity');
      const subtotal = OrderDomain.calcSubtotal(p.price, it.quantity);
      return { productId: p.id, quantity: it.quantity, price: p.price, subtotal };
    });
    const total = OrderDomain.calcTotal(lineItems);

    const order = await prisma.order.create({
      data: {
        userId,
        totalAmount: total,
        status: 'PENDING',
        items: { create: lineItems },
      },
      include: { items: true },
    });

    return order;
  }

  async listMyOrders(userId: string) {
    return prisma.order.findMany({ where: { userId }, include: { items: { include: { product: true } }, payments: true }, orderBy: { createdAt: 'desc' } });
  }

  async getMyOrder(userId: string, orderId: string) {
    const o = await prisma.order.findFirst({ where: { id: orderId, userId }, include: { items: { include: { product: true } }, payments: true } });
    if (!o) throw new HttpError(404, 'Order not found');
    return o;
  }
}
