/**
 * Money helpers. Rules: decisions.md and website/product-truth.md.
 * - Prices are whole US dollars.
 * - Totals are rounded UP to the nearest USD 5, inside a service line, never as a separate fee.
 */
export function up5(n: number): number {
  return Math.ceil(n / 5) * 5;
}

export type PriceLine = { label: string; amount: number; note?: string };

/** Rounds the total up to USD 5 and puts the difference into `lines[intoIndex]` (default: the car line). */
export function roundIntoLine(lines: PriceLine[], intoIndex = 0): { lines: PriceLine[]; total: number } {
  const sum = lines.reduce((a, l) => a + l.amount, 0);
  const diff = up5(sum) - sum;
  const out = lines.map((l, i) => (i === intoIndex ? { ...l, amount: l.amount + diff } : l));
  return { lines: out, total: sum + diff };
}
