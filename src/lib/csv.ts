import { parse } from 'csv-parse/sync';
import { readFileSync } from 'node:fs';

export function parseCsvFile(path: string): Record<string, string>[] {
  const content = readFileSync(path, 'utf8');
  const rows = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as Record<string, string>[];

  return rows.filter((row) => Object.values(row).some((v) => String(v ?? '').trim() !== ''));
}

export function parseMoney(value: string | number | undefined): number {
  if (value === undefined || value === null || value === '') return 0;
  const num = Number(String(value).replace(/[$,]/g, '').trim());
  if (Number.isNaN(num)) {
    throw new Error(`Invalid money value: ${value}`);
  }
  return num;
}

export function normalizeStr(value: string | undefined, fallback = 'UNKNOWN'): string {
  const v = (value ?? '').trim();
  return v === '' ? fallback : v;
}
