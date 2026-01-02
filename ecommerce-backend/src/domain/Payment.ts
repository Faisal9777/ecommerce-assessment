export class Payment {
  constructor(
    public readonly id: string,
    public readonly orderId: string,
    public readonly userId: string,
    public readonly provider: 'STRIPE' | 'BKASH',
    public transactionId: string,
    public status: 'PENDING' | 'SUCCESS' | 'FAILED',
    public rawResponse?: unknown,
  ) {}
}
