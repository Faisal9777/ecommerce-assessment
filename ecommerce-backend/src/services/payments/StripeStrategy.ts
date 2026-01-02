import Stripe from 'stripe';
import type { Order } from '@prisma/client';
import { PaymentStrategy, InitiatePaymentResult } from './PaymentStrategy.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

export class StripeStrategy implements PaymentStrategy {
  provider: 'stripe' = 'stripe';

  async initiate(order: Order): Promise<InitiatePaymentResult> {
    const intent = await stripe.paymentIntents.create({
      amount: order.totalAmount,
      currency: process.env.STRIPE_CURRENCY || 'usd',
      metadata: { orderId: order.id },
      // In real apps you may set automatic_payment_methods or payment_method_types.
      automatic_payment_methods: { enabled: true },
    });

    return { provider: 'stripe', transactionId: intent.id, clientSecret: intent.client_secret! };
  }

  async finalize(transactionId: string, raw: unknown) {
    // We trust Stripe webhooks, but you can also fetch the intent from Stripe for verification.
    const event = raw as Stripe.Event;
    const type = event.type;
    if (type === 'payment_intent.succeeded') return { status: 'success' as const };
    if (type === 'payment_intent.payment_failed' || type === 'payment_intent.canceled') return { status: 'failed' as const };
    return { status: 'failed' as const };
  }

  static getStripe() { return stripe; }
}
