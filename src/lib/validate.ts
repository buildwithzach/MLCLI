import { normalizeStr, parseMoney } from './csv.js';
import type { OrderRow, RefundRow } from '../types.js';

const ORDER_COLUMNS = ['order_id', 'order_date', 'country', 'discount_code', 'product_title', 'variant_title', 'vendor', 'sku', 'quantity', 'net_sales'];
const REFUND_COLUMNS = ['order_id', 'refund_date', 'sku', 'quantity_refunded', 'refund_amount', 'refund_reason'];

function assertColumns(rows: Record<string, string>[], required: string[], type: string): void {
  if (!rows.length) throw new Error(`${type} CSV has no rows.`);
  const columns = new Set(Object.keys(rows[0]));
  const missing = required.filter((c) => !columns.has(c));
  if (missing.length) throw new Error(`${type} CSV is missing required columns: ${missing.join(', ')}`);
}

export function parseOrders(rows: Record<string, string>[]): OrderRow[] {
  assertColumns(rows, ORDER_COLUMNS, 'orders');
  return rows.map((r, i) => {
    const quantity = Number(r.quantity ?? 0);
    if (Number.isNaN(quantity)) throw new Error(`Invalid quantity in orders row ${i + 2}`);
    return {
      order_id: String(r.order_id).trim(),
      order_date: (r.order_date ?? '').trim(),
      country: normalizeStr(r.country),
      discount_code: normalizeStr(r.discount_code, 'NO_DISCOUNT'),
      product_title: normalizeStr(r.product_title),
      variant_title: (r.variant_title ?? '').trim(),
      vendor: normalizeStr(r.vendor),
      sku: normalizeStr(r.sku),
      quantity,
      net_sales: parseMoney(r.net_sales),
    };
  });
}

export function parseRefunds(rows: Record<string, string>[]): RefundRow[] {
  assertColumns(rows, REFUND_COLUMNS, 'refunds');
  return rows.map((r, i) => {
    const quantity_refunded = Number(r.quantity_refunded ?? 0);
    if (Number.isNaN(quantity_refunded)) throw new Error(`Invalid quantity_refunded in refunds row ${i + 2}`);
    return {
      order_id: String(r.order_id).trim(),
      refund_date: (r.refund_date ?? '').trim(),
      sku: normalizeStr(r.sku),
      quantity_refunded,
      refund_amount: parseMoney(r.refund_amount),
      refund_reason: normalizeStr(r.refund_reason, 'UNKNOWN'),
    };
  });
}
