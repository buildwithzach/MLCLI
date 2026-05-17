import type { AnalyzeMetrics, RankedMetric } from '../../types.js';

const pct = (v: number) => `${(v * 100).toFixed(2)}%`;

function table(title: string, rows: RankedMetric[]): string {
  const lines = [title];
  for (const r of rows) {
    lines.push(`  - ${r.key}: ${pct(r.refundRate)} (${r.refunds}/${r.orders}), refunded $${r.refundedAmount.toFixed(2)}`);
  }
  return lines.join('\n');
}

export function toTerminalReport(m: AnalyzeMetrics): string {
  return [
    '=== Margin Leak Report ===',
    `Total orders: ${m.totalOrders}`,
    `Total refunds: ${m.totalRefunds}`,
    `Total refunded amount: $${m.totalRefundedAmount.toFixed(2)}`,
    `Overall refund rate: ${pct(m.overallRefundRate)}`,
    '',
    table('Top refunded products', m.topRefundedProducts),
    '',
    table('Top refunded SKUs', m.topRefundedSkus),
    '',
    table('Refund rate by vendor', m.refundRateByVendor),
    '',
    table('Refund rate by discount code', m.refundRateByDiscountCode),
    '',
    table('Refund rate by country', m.refundRateByCountry),
    '',
    'Common refund reasons',
    ...m.commonRefundReasons.slice(0, 10).map((r) => `  - ${r.reason}: ${r.count}`),
  ].join('\n');
}
