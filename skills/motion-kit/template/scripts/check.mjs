// The text check (references/review.md § 4): can a viewer read this film? It judges what was drawn, not what was meant.
// Called by `npm run check <id>`, which renders sampled frames with the probe on and passes them here.
//
// For every piece of text on screen, over the sampled frames:
//   FAIL never legible   its best contrast stays under 3:1 (WCAG's floor for large text)
//   FAIL cut             the frame edge cuts it for over 0.3 s, and it is not whole on screen for its reading time at some other moment (a camera may come close to what has been read; data-bleed: meant to be cut)
//   FAIL too fast        legible for less than its reading time (0.3 s + 0.2 s a word)
//                        data-skim (one of many, seen and not read through): 0.5 s is enough
//   warn out of focus   words in a 3D scene whose blur is never under a twenty-fifth of their height (kit/scenetext.ts: focusOn)
//   warn vanishes        it was legible, then drops under 2:1 while it stays on screen (a lit word that melts into the ground)
//   warn outside safe    legible outside the format's safe area (kit/safe.ts), 9:16 only
// Contrast is read from the pixels in the text's box: the ground is their median colour, the ink the colour farthest from it.
import {execFileSync} from 'node:child_process';

const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const med = (a) => a.sort((x, y) => x - y)[a.length >> 1];

/** Contrast ratio between the ink and the ground inside a box of an RGB frame; 1 when the box is off-frame. */
export function contrast(px, W, H, [x, y, w, h]) {
  const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(W, x + w), y1 = Math.min(H, y + h);
  if (x1 - x0 < 2 || y1 - y0 < 2) return 1;
  const step = Math.max(1, Math.floor(Math.sqrt(((x1 - x0) * (y1 - y0)) / 6000)));
  const R = [], G = [], B = [];
  for (let j = y0; j < y1; j += step) for (let i = x0; i < x1; i += step) { const o = (j * W + i) * 3; R.push(px[o]); G.push(px[o + 1]); B.push(px[o + 2]); }
  const g = [med([...R]), med([...G]), med([...B])];
  const far = R.map((_, i) => [Math.abs(R[i] - g[0]) + Math.abs(G[i] - g[1]) + Math.abs(B[i] - g[2]), i]).sort((a, b) => b[0] - a[0]);
  const top = far.slice(0, Math.max(1, Math.round(far.length * 0.03))).map(([, i]) => i); // the solid 3%: past antialiased edges and stray pixels
  const ink = [R, G, B].map((c) => top.reduce((s, i) => s + c[i], 0) / top.length);
  const a = lum(...g), b = lum(...ink);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * Judges samples [{f, t: [{text, x, y, w, h, bleed, id, line, contrast}]}] taken every `step` frames. Returns {fails, warns}.
 * `id` names a text whose string changes (typing); `line` is the sentence a word belongs to, read as a whole.
 * `part`: the samples are a range of the film (--frames), so a text already there at the first one or still there at the last is not judged.
 */
export function judge(samples, {W, H, fps, step, safe, part = false}) {
  const runs = [], open = new Map();
  for (const s of samples) {
    const now = new Map();
    for (const b of s.t) { const k = b.id ?? `${b.line ?? ''}|${b.text}`, o = now.get(k); if (!o || b.contrast > o.contrast) now.set(k, b); } // copies of one text count once
    for (const [k, b] of now) {
      let r = open.get(k);
      if (!r) { r = {text: b.text, line: b.line, skim: b.skim, first: s.f, seen: [], best: 1, cut: [], soft: Infinity, lost: 0, unsafe: 0}; open.set(k, r); runs.push(r); }
      if (b.text.length > r.text.length) r.text = b.text;
      r.last = s.f; r.best = Math.max(r.best, b.contrast);
      if (b.contrast >= 3) {
        r.seen.push(s.f); r.lost = 0; r.soft = Math.min(r.soft, b.soft ?? 0);
        if (!b.bleed && (b.x < 0 || b.y < 0 || b.x + b.w > W || b.y + b.h > H)) r.cut.push(s.f);
        if (safe && !b.bleed && (b.x < safe.left - 2 || b.y < safe.top - 2 || b.x + b.w > W - safe.right + 2 || b.y + b.h > H - safe.bottom + 2)) r.unsafe++;
      } else if (b.contrast < 2 && r.seen.length) r.lost++;
    }
    for (const k of [...open.keys()]) if (!now.has(k)) open.delete(k);
  }
  const sec = (n) => (n * step) / fps, fails = [], warns = [], lines = new Map();
  const need = (t, skim) => (skim ? 0.5 : 0.3 + 0.2 * t.split(/\s+/).length), from = samples[0]?.f, to = samples.at(-1)?.f, whole = new Map();
  // the frames where each sentence is whole: time enough there, and a cut elsewhere is a camera move
  for (const r of runs) {const k = r.line ?? r.text, o = whole.get(k) ?? new Set(), cut = new Set(r.cut); r.seen.forEach((f) => {if (!cut.has(f)) o.add(f);}); whole.set(k, o);}
  const name = (t, a, b) => `"${t.length > 48 ? t.slice(0, 48) + '…' : t}" (frames ${a}-${b})`;
  for (const r of runs) {
    const q = name(r.text, r.first, r.last);
    if (part && (r.first === from || r.last === to)) continue; // its beginning or its end lies outside the range
    if (r.best < 3) { fails.push(`never legible: ${q}, best contrast ${r.best.toFixed(1)}:1`); continue; }
    const t = r.line ?? r.text, had = sec(whole.get(t).size);
    if (sec(r.cut.length) > 0.3 && had < need(t, r.skim)) fails.push(`cut by the frame: ${q}, from ${r.cut[0]}; whole for ${had.toFixed(1)} s, needs ${need(t, r.skim).toFixed(1)} s`);
    if (sec(r.lost) > 0.5) warns.push(`vanishes: ${q}, unreadable for its last ${sec(r.lost).toFixed(1)} s`);
    if (r.soft > 0.04 && r.soft < Infinity) warns.push(`out of focus: ${q}, blurred by ${(r.soft * 100).toFixed(0)}% of its height at best; focusOn(words, shot) brings it into focus`);
    if (sec(r.unsafe) > 0.3) warns.push(`outside the safe area: ${q}`);
    // a line is one thing to read: its words' legible frames count together
    const k = r.line ? `${r.line}|` : `${r.text}|${r.first}`, g = lines.get(k) ?? {text: r.line ?? r.text, skim: r.skim, first: r.first, last: r.last, seen: new Set()};
    r.seen.forEach((f) => g.seen.add(f)); g.first = Math.min(g.first, r.first); g.last = Math.max(g.last, r.last); lines.set(k, g);
  }
  for (const g of lines.values()) {
    const has = sec(g.seen.size);
    if (has < need(g.text, g.skim)) fails.push(`too fast: ${name(g.text, g.first, g.last)}, legible ${has.toFixed(1)} s, needs ${need(g.text, g.skim).toFixed(1)} s`);
  }
  return {fails, warns};
}

/** Reads a PNG as RGB bytes. */
export const readRgb = (file) => execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], {maxBuffer: 1 << 28});
