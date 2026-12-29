// The broken frame: once in some hundreds of frames the browser hands over a picture with a stale piece in it (a part of a word drawn twice), on one frame only. No text box, no rhythm and
// no mean difference shows it. Two steps find it: the frames whose picture appears and is gone again at once are the suspects; each suspect is then drawn a second time.
// A frame that is only fast motion or a designed flash comes out the same. A frame that comes out different was broken.
//   npm run stray <id> [-- --file out/<id>/master.mp4]      on a finished video. `farm` and `review` do it by themselves, before the video is made, and put the good frame in.
import {spawnSync} from 'node:child_process';

export const W = 480, H = 272;
const B = 16, COLS = W / B, ROWS = H / B, MOST = 40, FLOOR = 0.5;
/** Mean of each 16 × 16 block of `at(i)`. */
const blocks = (at) => {const o = new Float64Array(COLS * ROWS); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o[(y >> 4) * COLS + (x >> 4)] += at(y * W + x); return o.map((v) => v / (B * B));};
const top = (a, n) => [...a].sort((x, y) => y - x).slice(0, n).reduce((s, v) => s + v, 0) / n;

/** Frames of a W × H grey film with something that is on them and on neither neighbour, worst first; judged against the three frames on each side, because fast motion does it all the time. */
export function suspects(film, most = MOST) {
  const n = film.length / (W * H), score = new Float64Array(n);
  for (let f = 1; f < n - 1; f++) {
    const c = f * W * H, a = c - W * H, z = c + W * H;
    const own = blocks((i) => Math.min(Math.abs(film[c + i] - film[a + i]), Math.abs(film[c + i] - film[z + i]))), gone = blocks((i) => Math.abs(film[a + i] - film[z + i]));
    score[f] = top(own.map((v, i) => Math.max(0, v - gone[i])), 4);
  }
  const out = [];
  for (let f = 1; f < n - 1; f++) {const near = [-3, -2, -1, 1, 2, 3].map((d) => score[f + d] ?? 0).sort((x, y) => y - x), s = score[f] - near[1]; if (s > FLOOR) out.push([f, s]);}
  const list = out.sort((x, y) => y[1] - x[1]).slice(0, most).map(([f]) => f);
  // places left: the frames that change most, where a broken piece hides in the motion
  for (const f of [...score.keys()].sort((x, y) => score[y] - score[x])) {if (list.length >= most || score[f] <= FLOOR) break; if (!list.includes(f)) list.push(f);}
  return list;
}
/** How far `a` is from the nearest value of `b` within one pixel: moving text may be drawn a fraction of a pixel aside, and that is not a broken frame. */
const off = (a, b) => (i) => {let least = 255; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {const j = i + y * W + x; if (j >= 0 && j < b.length) least = Math.min(least, Math.abs(a[i] - b[j]));} return least;};
/** How far two pictures of one frame are apart in their worst block, in grey levels. */
export const differ = (a, b) => Math.max(...blocks(off(a, b)), ...blocks(off(b, a)));

/** Pictures or a video as W × H grey frames; `input` are ffmpeg's input arguments. Through RGB: a video's own grey (BT.709) weighs red and blue differently from a picture's, and a saturated colour then looked like a broken frame. */
export const grey = (...input) => {const r = spawnSync('ffmpeg', ['-v', 'error', ...input, '-vf', `scale=${W}:${H}:flags=area,format=rgb24,format=gray`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], {maxBuffer: 2 ** 31 - 1}); if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`); return new Uint8Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length);};
