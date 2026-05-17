import type { AnalyzeMetrics, RankedMetric } from '../../types.js';

function section(title: string, rows: RankedMetric[]): string {
  const header = `## ${title}\n\n| Key | Refund Rate | Refunds | Orders | Refunded Amount |\n|---|---:|---:|---:|---:|`;
  const body = rows.map((r) => `| ${r.key} | ${(r.refundRate * 100).toFixed(2)}% | ${r.refunds} | ${r.orders} | $${r.refundedAmount.toFixed(2)} |`).join('\n');
  return `${header}\n${body}`;
}

export function toMarkdownReport(m: AnalyzeMetrics): string {
  return [
    '# Margin Leak Refund Analysis',
    '',
    `- Total orders: **${m.totalOrders}**`,
    `- Total refunds: **${m.totalRefunds}**`,
    `- Total refunded amount: **$${m.totalRefundedAmount.toFixed(2)}**`,
    `- Overall refund rate: **${(m.overallRefundRate * 100).toFixed(2)}%**`,
    '',
    section('Top refunded products', m.topRefundedProducts),
    '',
    section('Top refunded SKUs', m.topRefundedSkus),
    '',
    section('Refund rate by vendor', m.refundRateByVendor),
    '',
    section('Refund rate by discount code', m.refundRateByDiscountCode),
    '',
    section('Refund rate by country', m.refundRateByCountry),
    '',
    '## Common refund reasons',
    ...m.commonRefundReasons.map((r) => `- ${r.reason}: ${r.count}`),
  ].join('\n');
}
