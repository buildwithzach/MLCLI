import type { AnalyzeMetrics } from '../../types.js';

export function toJsonReport(m: AnalyzeMetrics): string {
  return JSON.stringify(m, null, 2);
}
