import { prisma } from '../shared/prisma.js';
import { HttpError } from '../shared/errorHandler.js';
import { ProductService } from './ProductService.js';
import { StripeStrategy } from './payments/StripeStrategy.js';
import { BkashStrategy } from './payments/BkashStrategy.js';
import type { PaymentProvider } from '@prisma/client';

export class PaymentService {
  private productService = new ProductService();
  private stripe = new StripeStrategy();
  private bkash = new BkashStrategy();

  private getStrategy(provider: PaymentProvider) {
    switch (provider) {
      case 'STRIPE': return this.stripe;
      case 'BKASH': return this.bkash;
      default: throw new HttpError(400, 'Unsupported provider');
    }
  }

  async startPayment(userId: string, orderId: string, provider: PaymentProvider) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: true },
    });
    if (!order) throw new HttpError(404, 'Order not found');
    if (order.status !== 'PENDING') throw new HttpError(409, 'Order is not payable');

    const strategy = this.getStrategy(provider);
    const init = await strategy.initiate(order);

    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        userId,
        provider,
        transactionId: init.transactionId,
        status: 'PENDING',
        rawResponse: init as any,
      }
    });

    return { payment, init };
  }

  /**
   * Marks payment success/failure and updates order + stock atomically.
   */
  async markPaymentResult(transactionId: string, provider: PaymentProvider, status: 'SUCCESS' | 'FAILED', raw: unknown) {
    const payment = await prisma.payment.findUnique({ where: { transactionId } });
    if (!payment) throw new HttpError(404, 'Payment not found');
    if (payment.provider !== provider) throw new HttpError(400, 'Provider mismatch');

    // idempotent update: if already SUCCESS, do nothing
    if (payment.status === 'SUCCESS') return { ok: true, already: true };

    return prisma.$transaction(async (tx) => {
      const p2 = await tx.payment.update({
        where: { id: payment.id },
        data: { status, rawResponse: raw as any },
        include: { order: { include: { items: true } } }
      });

      if (status === 'SUCCESS') {
        // Reduce stock safely
        await this.productService.reduceStockAtomic(p2.order.items.map(i => ({ productId: i.productId, quantity: i.quantity })));
        await tx.order.update({ where: { id: p2.orderId }, data: { status: 'PAID' } });
      } else {
        await tx.order.update({ where: { id: p2.orderId }, data: { status: 'CANCELED' } });
      }

      return { ok: true };
    });
  }

  async listMyPayments(userId: string) {
    return prisma.payment.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }
}
