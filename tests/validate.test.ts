import { describe, expect, it } from 'vitest';
import { parseOrders, parseRefunds } from '../src/lib/validate.js';

describe('validate parsing', () => {
  it('normalizes empty fields', () => {
    const orders = parseOrders([
      { order_id: '1', order_date: '', country: '', discount_code: '', product_title: '', variant_title: '', vendor: '', sku: 'SKU1', quantity: '1', net_sales: '10.00' },
    ] as unknown as Record<string, string>[]);
    expect(orders[0].country).toBe('UNKNOWN');
    expect(orders[0].discount_code).toBe('NO_DISCOUNT');
  });

  it('throws for missing columns', () => {
    expect(() => parseRefunds([{ order_id: '1' }] as Record<string, string>[])).toThrow();
  });
});
