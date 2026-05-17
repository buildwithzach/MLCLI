import { writeFileSync } from 'node:fs';
import { parseCsvFile } from '../lib/csv.js';
import { computeMetrics } from '../lib/metrics.js';
import { toJsonReport } from '../lib/reporters/json.js';
import { toMarkdownReport } from '../lib/reporters/markdown.js';
import { toTerminalReport } from '../lib/reporters/terminal.js';
import { parseOrders, parseRefunds } from '../lib/validate.js';
import type { AnalyzeOptions } from '../types.js';

export async function runAnalyze(ordersPath: string, refundsPath: string, options: AnalyzeOptions): Promise<void> {
  const orderRows = parseCsvFile(ordersPath);
  const refundRows = parseCsvFile(refundsPath);

  const orders = parseOrders(orderRows);
  const refunds = parseRefunds(refundRows);

  const metrics = computeMetrics(orders, refunds, options.minOrders, options.groupBy, options.since);
  const terminal = toTerminalReport(metrics);
  console.log(terminal);

  if (options.out) {
    writeFileSync(options.out, toMarkdownReport(metrics), 'utf8');
    console.log(`\nMarkdown report written: ${options.out}`);
  }

  if (options.json) {
    console.log(`\n${toJsonReport(metrics)}`);
  }
}
