import express, { Router } from 'express';
import Stripe from 'stripe';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { HttpError } from '../../shared/errorHandler.js';
import { StripeStrategy } from '../../services/payments/StripeStrategy.js';
import { PaymentService } from '../../services/PaymentService.js';

export const stripeWebhookRouter = Router();
const paySvc = new PaymentService();
const stripe = StripeStrategy.getStripe();

// Use raw body parser only for this router, per Stripe docs.
stripeWebhookRouter.post('/',
  express.raw({ type: 'application/json' }),
  asyncHandler(async (req, res) => {
    const sig = req.header('stripe-signature');
    if (!sig) throw new HttpError(400, 'Missing Stripe-Signature');

    const secret = process.env.STRIPE_WEBHOOK_SECRET!;
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, secret);
    } catch (err: any) {
      throw new HttpError(400, 'Stripe signature verification failed', { message: err?.message });
    }

    if (event.type.startsWith('payment_intent.')) {
      const pi = event.data.object as Stripe.PaymentIntent;
      const transactionId = pi.id;

      if (event.type === 'payment_intent.succeeded') {
        await paySvc.markPaymentResult(transactionId, 'STRIPE', 'SUCCESS', event);
      } else if (event.type === 'payment_intent.payment_failed' || event.type === 'payment_intent.canceled') {
        await paySvc.markPaymentResult(transactionId, 'STRIPE', 'FAILED', event);
      }
    }

    res.json({ received: true });
  })
);
