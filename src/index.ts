#!/usr/bin/env node
import { Command } from 'commander';
import { runAnalyze } from './commands/analyze.js';
import type { GroupByKey } from './types.js';

const validGroups: GroupByKey[] = ['product', 'sku', 'vendor', 'discount_code', 'country'];

const program = new Command();
program.name('margin-leak').description('Ecommerce refund analytics CLI').version('0.1.0');

program
  .command('analyze <ordersCsv> <refundsCsv>')
  .description('Analyze orders and refunds CSV exports')
  .option('--out <path>', 'Output markdown report path')
  .option('--json', 'Print JSON output')
  .option('--min-orders <n>', 'Minimum orders threshold for rate rankings', '5')
  .option('--group-by <group>', 'Grouping key for selected ranking', 'product')
  .option('--since <date>', 'Only include rows since YYYY-MM-DD')
  .action(async (ordersCsv, refundsCsv, opts) => {
    const groupBy = opts.groupBy as GroupByKey;
    if (!validGroups.includes(groupBy)) {
      throw new Error(`Invalid --group-by value. Use one of: ${validGroups.join(', ')}`);
    }
    const minOrders = Number(opts.minOrders);
    if (Number.isNaN(minOrders) || minOrders < 1) {
      throw new Error('--min-orders must be a positive integer');
    }
    await runAnalyze(ordersCsv, refundsCsv, {
      out: opts.out,
      json: Boolean(opts.json),
      minOrders,
      groupBy,
      since: opts.since,
    });
  });

program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
