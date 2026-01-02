import { Order } from '../../domain/Order.js';

test('Order.calcTotal is deterministic', () => {
  const items = [
    { price: 100, quantity: 2 }, // 200
    { price: 50, quantity: 3 },  // 150
  ];
  expect(Order.calcTotal(items)).toBe(350);
});

test('Order.calcSubtotal', () => {
  expect(Order.calcSubtotal(999, 2)).toBe(1998);
});
