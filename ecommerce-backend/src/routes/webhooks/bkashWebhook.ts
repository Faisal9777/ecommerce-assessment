import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { PaymentService } from '../../services/PaymentService.js';
import { BkashStrategy } from '../../services/payments/BkashStrategy.js';
import { HttpError } from '../../shared/errorHandler.js';

export const bkashWebhookRouter = Router();
const paySvc = new PaymentService();
const bkash = new BkashStrategy();

/**
 * bKash typical flow:
 * - Backend creates payment -> frontend redirects to bkashURL.
 * - bKash redirects user back to callbackURL with paymentID + status (and maybe other params).
 * - IMPORTANT guideline: execute payment ONLY if create-payment callback indicates success.
 */
bkashWebhookRouter.get('/callback', asyncHandler(async (req, res) => {
  const paymentID = String(req.query.paymentID || '');
  const status = String(req.query.status || '').toLowerCase(); // success / failure / cancel (varies)

  if (!paymentID) throw new HttpError(400, 'Missing paymentID');

  if (status !== 'success') {
    await paySvc.markPaymentResult(paymentID, 'BKASH', 'FAILED', { query: req.query });
    return res.redirect('/payment/failed'); // frontend route
  }

  // execute payment
  const result = await bkash.finalize(paymentID, { query: req.query });
  if (result.status === 'success') {
    await paySvc.markPaymentResult(paymentID, 'BKASH', 'SUCCESS', { query: req.query, executed: true });
    return res.redirect('/payment/success');
  } else {
    await paySvc.markPaymentResult(paymentID, 'BKASH', 'FAILED', { query: req.query, executed: false });
    return res.redirect('/payment/failed');
  }
}));
