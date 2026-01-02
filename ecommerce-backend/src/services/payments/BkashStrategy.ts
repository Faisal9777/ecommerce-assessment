import axios from 'axios';
import type { Order } from '@prisma/client';
import { PaymentStrategy, InitiatePaymentResult } from './PaymentStrategy.js';
import { initRedis, redis } from '../../shared/redis.js';

type BkashTokens = { id_token: string; refresh_token: string };

export class BkashStrategy implements PaymentStrategy {
  provider: 'bkash' = 'bkash';

  private baseUrl = process.env.BKASH_BASE_URL!;
  private appKey = process.env.BKASH_APP_KEY!;
  private appSecret = process.env.BKASH_APP_SECRET!;
  private username = process.env.BKASH_USERNAME!;
  private password = process.env.BKASH_PASSWORD!;
  private callbackURL = process.env.BKASH_CALLBACK_URL!;

  private async getTokens(): Promise<BkashTokens> {
    // bKash tokens: id_token ~ 1 hour, refresh_token ~ 28 days (per bKash doc)
    await initRedis();
    const cached = await redis.get('bkash:tokens');
    if (cached) return JSON.parse(cached);

    const url = `${this.baseUrl}/tokenized/checkout/token/grant`;
    const res = await axios.post(url, { app_key: this.appKey, app_secret: this.appSecret }, {
      headers: { username: this.username, password: this.password, 'Content-Type': 'application/json' },
      timeout: 30000,
    });

    const tokens: BkashTokens = { id_token: res.data.id_token, refresh_token: res.data.refresh_token };
    await redis.setEx('bkash:tokens', 55 * 60, JSON.stringify(tokens)); // keep a safety margin
    await redis.setEx('bkash:refresh_token', 28 * 24 * 60 * 60, tokens.refresh_token);
    return tokens;
  }

  private async authHeaders() {
    const t = await this.getTokens();
    return { Authorization: t.id_token, 'X-APP-Key': this.appKey, 'Content-Type': 'application/json' };
  }

  async initiate(order: Order): Promise<InitiatePaymentResult> {
    const url = `${this.baseUrl}/tokenized/checkout/create`;
    const body = {
      mode: '0011', // checkout
      payerReference: order.userId,
      callbackURL: this.callbackURL,
      amount: (order.totalAmount / 100).toFixed(2),
      currency: 'BDT',
      intent: 'sale',
      merchantInvoiceNumber: order.id,
    };

    const res = await axios.post(url, body, { headers: await this.authHeaders(), timeout: 30000 });
    // Typical response includes paymentID + bkashURL
    return { provider: 'bkash', transactionId: res.data.paymentID, bkashURL: res.data.bkashURL };
  }

  async finalize(transactionId: string, raw: unknown) {
    // Called after redirect/callback when payment is "success" and we can execute.
    // bKash guideline: call execute only for success status from create payment callback.
    const url = `${this.baseUrl}/tokenized/checkout/execute`;
    const res = await axios.post(url, { paymentID: transactionId }, { headers: await this.authHeaders(), timeout: 30000 });

    const statusCode = String(res.data.statusCode ?? '');
    if (statusCode === '0000') return { status: 'success' as const };
    return { status: 'failed' as const };
  }

  async query(transactionId: string) {
    const url = `${this.baseUrl}/tokenized/checkout/payment/status`;
    const res = await axios.post(url, { paymentID: transactionId }, { headers: await this.authHeaders(), timeout: 30000 });
    return res.data;
  }
}
