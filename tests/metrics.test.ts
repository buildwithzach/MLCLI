import { describe, expect, it } from 'vitest';
import { computeMetrics, joinRefunds } from '../src/lib/metrics.js';
import type { OrderRow, RefundRow } from '../src/types.js';

const orders: OrderRow[] = [
  { order_id: '1', order_date: '2026-01-01', country: 'US', discount_code: 'NO_DISCOUNT', product_title: 'A', variant_title: '', vendor: 'V1', sku: 'SKU1', quantity: 1, net_sales: 10 },
  { order_id: '2', order_date: '2026-01-02', country: 'US', discount_code: 'SAVE', product_title: 'B', variant_title: '', vendor: 'V2', sku: 'SKU2', quantity: 1, net_sales: 20 },
  { order_id: '3', order_date: '2026-01-03', country: 'CA', discount_code: 'SAVE', product_title: 'B', variant_title: '', vendor: 'V2', sku: 'SKU2', quantity: 1, net_sales: 20 },
  { order_id: '4', order_date: '2026-01-04', country: 'CA', discount_code: 'NO_DISCOUNT', product_title: 'A', variant_title: '', vendor: 'V1', sku: 'SKU1', quantity: 1, net_sales: 10 },
  { order_id: '5', order_date: '2026-01-05', country: 'US', discount_code: 'NO_DISCOUNT', product_title: 'A', variant_title: '', vendor: 'V1', sku: 'SKU1', quantity: 1, net_sales: 10 },
];
const refunds: RefundRow[] = [
  { order_id: '1', refund_date: '2026-01-06', sku: 'SKU1', quantity_refunded: 1, refund_amount: 10, refund_reason: 'Damaged' },
  { order_id: '2', refund_date: '2026-01-06', sku: 'SKU2', quantity_refunded: 1, refund_amount: 20, refund_reason: 'Late' },
];

describe('metrics', () => {
  it('joins by order_id + sku', () => {
    const joined = joinRefunds(orders, refunds);
    expect(joined[0].order?.product_title).toBe('A');
  });

  it('computes totals', () => {
    const m = computeMetrics(orders, refunds, 1, 'product');
    expect(m.totalOrders).toBe(5);
    expect(m.totalRefunds).toBe(2);
    expect(m.totalRefundedAmount).toBe(30);
  });
});
