import type { AnalyzeMetrics, GroupByKey, OrderRow, RankedMetric, RefundRow } from '../types.js';

type JoinedRefund = RefundRow & { order?: OrderRow };

export function filterSince<T extends { order_date?: string; refund_date?: string }>(rows: T[], since?: string): T[] {
  if (!since) return rows;
  const cutoff = new Date(`${since}T00:00:00Z`);
  return rows.filter((row) => {
    const raw = row.order_date || row.refund_date;
    if (!raw) return true;
    const d = new Date(`${raw}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d >= cutoff;
  });
}

export function joinRefunds(orders: OrderRow[], refunds: RefundRow[]): JoinedRefund[] {
  const byOrder = new Map<string, OrderRow[]>();
  for (const o of orders) {
    byOrder.set(o.order_id, [...(byOrder.get(o.order_id) ?? []), o]);
  }
  return refunds.map((r) => {
    const matches = byOrder.get(r.order_id) ?? [];
    const bySku = matches.find((o) => o.sku === r.sku);
    return { ...r, order: bySku ?? matches[0] };
  });
}

function rankByDimension(orders: OrderRow[], joined: JoinedRefund[], field: keyof OrderRow, minOrders: number): RankedMetric[] {
  const ordersMap = new Map<string, number>();
  const refundsMap = new Map<string, { count: number; amount: number }>();

  for (const o of orders) ordersMap.set(String(o[field]), (ordersMap.get(String(o[field])) ?? 0) + 1);
  for (const r of joined) {
    const key = r.order ? String(r.order[field]) : 'UNKNOWN';
    const curr = refundsMap.get(key) ?? { count: 0, amount: 0 };
    curr.count += 1;
    curr.amount += r.refund_amount;
    refundsMap.set(key, curr);
  }

  return [...ordersMap.entries()]
    .filter(([, ordersCount]) => ordersCount >= minOrders)
    .map(([key, ordersCount]) => {
      const r = refundsMap.get(key) ?? { count: 0, amount: 0 };
      return {
        key,
        orders: ordersCount,
        refunds: r.count,
        refundRate: ordersCount ? r.count / ordersCount : 0,
        refundedAmount: r.amount,
      };
    })
    .sort((a, b) => b.refundRate - a.refundRate || b.refunds - a.refunds)
    .slice(0, 10);
}

export function computeMetrics(ordersInput: OrderRow[], refundsInput: RefundRow[], minOrders: number, groupBy: GroupByKey, since?: string): AnalyzeMetrics {
  const orders = filterSince(ordersInput, since);
  const refunds = filterSince(refundsInput, since);
  const joined = joinRefunds(orders, refunds);
  const totalOrders = new Set(orders.map((o) => o.order_id)).size;
  const totalRefunds = refunds.length;
  const totalRefundedAmount = refunds.reduce((acc, r) => acc + r.refund_amount, 0);
  const overallRefundRate = totalOrders ? totalRefunds / totalOrders : 0;

  const reasonMap = new Map<string, number>();
  for (const r of refunds) reasonMap.set(r.refund_reason, (reasonMap.get(r.refund_reason) ?? 0) + 1);

  const fieldByGroup: Record<GroupByKey, keyof OrderRow> = {
    product: 'product_title',
    sku: 'sku',
    vendor: 'vendor',
    discount_code: 'discount_code',
    country: 'country',
  };

  return {
    totalOrders,
    totalRefunds,
    totalRefundedAmount,
    overallRefundRate,
    topRefundedProducts: rankByDimension(orders, joined, 'product_title', minOrders),
    topRefundedSkus: rankByDimension(orders, joined, 'sku', minOrders),
    refundRateByVendor: rankByDimension(orders, joined, 'vendor', minOrders),
    refundRateByDiscountCode: rankByDimension(orders, joined, 'discount_code', minOrders),
    refundRateByCountry: rankByDimension(orders, joined, 'country', minOrders),
    commonRefundReasons: [...reasonMap.entries()].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count),
    selectedGroupBy: rankByDimension(orders, joined, fieldByGroup[groupBy], minOrders),
  };
}
