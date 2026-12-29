// The rhythm check (references/review.md § 4): does the film move like the reference it chose?
//
//   npm run energy <id>                    against timing.ts LIKE (a name in PROFILES), or only the rules that hold for every film
//   node scripts/rhythm.mjs <video.mp4> [--like notion-calendar-ios] [--hold-end 30] [--fps 30]
//   node scripts/rhythm.mjs --profile <reference.mp4>      prints the row to add to PROFILES after a study
//
// Good films differ here by a factor of 20, so there is no single bar: a calm one and a busy one are both right. Read at 12 fps on
// 192x108 grey, leaving out the end card's hold:
//   active  share of steps where the frame visibly changes        moving  share of pixels changing in the median step
//   still   longest stretch with nothing moving, in seconds       busy    share of steps where over a quarter of the pixels change
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

export const PROFILES = {
  'ai-studio-voice': {active: 0.952, moving: 0.1263, still: 2.17, busy: 0.306},
  'eleven-realtime': {active: 0.858, moving: 0.1434, still: 2.58, busy: 0.365},
  'notion-calendar-ios': {active: 0.497, moving: 0.0066, still: 1.25, busy: 0.108},
  'dot-assistant': {active: 0.596, moving: 0.0323, still: 2.08, busy: 0.112},
  'clerk-agent-metrics': {active: 0.598, moving: 0.0523, still: 2.92, busy: 0.027},
  'linear-loops': {active: 0.765, moving: 0.0483, still: 2.58, busy: 0.019},
  'clerk-userbutton': {active: 0.576, moving: 0.074, still: 2.25, busy: 0.079},
  'linear-orbit': {active: 0.794, moving: 0.1443, still: 0, busy: 0.291},
  'notion-notetaker': {active: 0.664, moving: 0.0305, still: 1, busy: 0.068},
};

const pct = (v) => `${(v * 100).toFixed(0)}%`;
/** Judges a profile against a reference by name (or against none). */
export function compare(p, like, lit = false) { // lit: a 3D stage, where moving light and a drifting camera count as motion, so only a picture that stands still too long is judged
  const r = like ? PROFILES[like] : null, fails = [];
  if (like && !r) throw new Error(`rhythm: no profile for "${like}". Known: ${Object.keys(PROFILES).join(', ')}`);
  if (!lit && p.active >= 0.985 && !(r && r.active >= 0.97)) fails.push(`no rest: something moves in ${pct(p.active)} of the film; let an idea land before the next one starts`);
  const hold = r ? Math.max(1, r.still) + 0.4 : 3; // no reference held a frame for over 3 s before its end card
  if (p.still > hold) fails.push(`still for ${p.still.toFixed(1)} s with nothing moving${r ? `; ${like} never holds over ${r.still.toFixed(1)} s` : ''}`);
  if (r && !lit) {
    if (p.active > r.active + 0.2 || p.moving > Math.max(4 * r.moving, r.moving + 0.08)) fails.push(`busier than ${like}: moves in ${pct(p.active)} of the film (${pct(r.active)}), ${pct(p.moving)} of the frame at a time (${pct(r.moving)})`);
    if (p.active < r.active - 0.2 || (p.moving < r.moving / 4 && p.busy < r.busy / 3)) fails.push(`calmer than ${like}: moves in ${pct(p.active)} of the film (${pct(r.active)}), ${pct(p.moving)} of the frame at a time (${pct(r.moving)})`);
  }
  return {fails};
}

export function profile(file, holdEndSeconds = 1) {
  const W = 192, H = 108, N = W * H;
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `fps=12,scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-'], {maxBuffer: 1 << 30});
  const n = raw.length / N, mean = [], mov = [];
  for (let f = 1; f < n; f++) {
    let s = 0, k = 0;
    for (let i = 0; i < N; i++) { const d = Math.abs(raw[f * N + i] - raw[(f - 1) * N + i]); s += d; if (d >= 4) k++; }
    mean.push(s / N); mov.push(k / N);
  }
  const end = Math.max(1, mean.length - Math.round(12 * holdEndSeconds)), M = mean.slice(0, end), V = mov.slice(0, end);
  let run = 0, still = 0, stillAt = 0;
  M.forEach((v, i) => { run = v < 0.1 ? run + 1 : 0; if (run > still) { still = run; stillAt = i - run + 1; } });
  const share = (a, q) => a.filter(q).length / a.length, sorted = [...V].sort((a, b) => a - b), mid = sorted.length / 2;
  const median = sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2;
  return {active: +share(M, (v) => v > 0.4).toFixed(3), moving: +median.toFixed(4), still: +(still / 12).toFixed(2), busy: +share(V, (v) => v > 0.25).toFixed(3), stillAt: +(stillAt / 12).toFixed(1)};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const file = a.find((v, i) => !v.startsWith('--') && !['--like', '--hold-end', '--fps'].includes(a[i - 1]));
  if (!file) throw new Error('Name a video: node scripts/rhythm.mjs <video.mp4> [--like <entry>]');
  const p = profile(file, Number(opt('--hold-end') ?? 30) / Number(opt('--fps') ?? 30)), {stillAt, ...row} = p;
  if (a.includes('--profile')) { console.log(JSON.stringify(row)); process.exit(0); }
  const like = opt('--like'), {fails} = compare(p, like, a.includes('--lit'));
  console.log(`moves in ${pct(p.active)} of the film, ${(p.moving * 100).toFixed(1)}% of the frame at a time; big moves ${pct(p.busy)}; longest still ${p.still} s (at ${stillAt} s)${like ? `; against ${like}` : '; no LIKE in timing.ts, so only the rules for every film'}`);
  for (const f of fails) console.log(`FAIL ${f}`);
  if (!fails.length) console.log('ok');
  process.exitCode = fails.length ? 1 : 0;
}
