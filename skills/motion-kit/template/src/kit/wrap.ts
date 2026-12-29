// Line breaking for headlines, as plain arithmetic (no React), so tests read it too.
const width = (w: number[], sp: number, a: number, b: number) => w.slice(a, b).reduce((s, v) => s + v, 0) + sp * (b - a - 1);

/** Breaks words of these widths into the fewest lines no wider than `max`, with the widest line as narrow as possible. Returns word indexes per line. */
export function balance(widths: number[], space: number, max: number): number[][] {
  const n = widths.length;
  let lines = 1;
  for (let i = 1, from = 0; i < n; i++) if (width(widths, space, from, i + 1) > max) { lines++; from = i; }
  // best[l][i]: the narrowest widest line that sets the first i words in l lines
  const best = Array.from({length: lines + 1}, () => new Array<number>(n + 1).fill(Infinity)), cut = best.map((r) => r.map(() => 0));
  best[0][0] = 0;
  for (let l = 1; l <= lines; l++) for (let i = l; i <= n; i++) for (let j = l - 1; j < i; j++) {
    const v = Math.max(best[l - 1][j], width(widths, space, j, i));
    if (v < best[l][i] - 1e-6) { best[l][i] = v; cut[l][i] = j; }
  }
  const out: number[][] = [];
  for (let l = lines, i = n; l > 0; i = cut[l][i], l--) out.unshift(Array.from({length: i - cut[l][i]}, (_, k) => cut[l][i] + k));
  return out;
}
