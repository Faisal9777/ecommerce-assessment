export type OrderItemInput = { productId: string; quantity: number; price: number };

export class Order {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public totalAmount: number,
    public status: 'PENDING' | 'PAID' | 'CANCELED',
  ) {}

  static calcSubtotal(price: number, qty: number) {
    return price * qty;
  }

  static calcTotal(items: Array<{ price: number; quantity: number }>) {
    return items.reduce((sum, it) => sum + (it.price * it.quantity), 0);
  }
}
