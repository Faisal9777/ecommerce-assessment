import type { Order } from '@prisma/client';

export type InitiatePaymentResult =
  | { provider: 'stripe'; transactionId: string; clientSecret: string }
  | { provider: 'bkash'; transactionId: string; bkashURL: string };

export interface PaymentStrategy {
  provider: 'stripe' | 'bkash';
  initiate(order: Order): Promise<InitiatePaymentResult>;
  // provider-specific "finalize" step (called from webhook/callback)
  finalize(transactionId: string, raw: unknown): Promise<{ status: 'success' | 'failed' }>;
}
