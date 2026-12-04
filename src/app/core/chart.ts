import { StatementLine } from './models';

export interface ChartPoint {
  x: number;
  y: number;
  balance: number;
  at: string;
}

/**
 * Maps a statement (newest first, as the API returns it) to SVG coordinates for a balance-over-time line,
 * oldest on the left. Pure function, so it is easy to unit test.
 */
export function balancePoints(lines: StatementLine[], width: number, height: number, padding = 8): ChartPoint[] {
  const ordered = [...lines].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  if (ordered.length === 0) {
    return [];
  }
  const balances = ordered.map((l) => Number(l.balanceAfter));
  const min = Math.min(0, ...balances);
  const max = Math.max(...balances);
  const span = max - min || 1;
  const step = ordered.length > 1 ? (width - padding * 2) / (ordered.length - 1) : 0;
  return ordered.map((line, i) => ({
    x: padding + i * step,
    y: height - padding - ((Number(line.balanceAfter) - min) / span) * (height - padding * 2),
    balance: Number(line.balanceAfter),
    at: line.createdAt,
  }));
}
