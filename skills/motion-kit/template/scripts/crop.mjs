// Where the 1:1 crops of the gate look: the square with the most drawing in it, not a fixed place that may be bare ground.
import {execFileSync} from 'node:child_process';

/** The square of `side` px (in an image `w` wide, seen as a grey picture `gw` × `gh`) with the most edges; the nearer to the middle wins a tie. Returns its top left corner in px of the image. */
export function richest(px, gw, gh, w, side) {
  const k = gw / w, n = Math.min(gw, gh, Math.max(1, Math.round(side * k))), sum = new Float64Array((gw + 1) * (gh + 1));
  for (let y = 0; y < gh; y++) for (let x = 0, row = 0; x < gw; x++) {const i = y * gw + x, e = (x + 1 < gw ? Math.abs(px[i + 1] - px[i]) : 0) + (y + 1 < gh ? Math.abs(px[i + gw] - px[i]) : 0); row += Math.min(e, 60); sum[(y + 1) * (gw + 1) + x + 1] = sum[y * (gw + 1) + x + 1] + row;}
  let best = -1, at = [0, 0]; const step = Math.max(1, Math.round(n / 8));
  for (let y = 0; y + n <= gh; y += step) for (let x = 0; x + n <= gw; x += step) {
    const s = sum[(y + n) * (gw + 1) + x + n] - sum[y * (gw + 1) + x + n] - sum[(y + n) * (gw + 1) + x] + sum[y * (gw + 1) + x], far = Math.hypot(x + n / 2 - gw / 2, y + n / 2 - gh / 2) / Math.hypot(gw / 2, gh / 2), v = s * (1 - 0.15 * far);
    if (v > best) {best = v; at = [x, y];}
  }
  return [Math.min(w - side, Math.round(at[0] / k)), Math.round(at[1] / k)];
}

/** The ffmpeg crop of `file` around its richest square. */
export const busiest = (file, side = 450) => {
  const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]).toString().trim().split(',').map(Number), s = Math.min(side, w, h), gw = Math.round(w / 4), gh = Math.round(h / 4);
  const px = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `scale=${gw}:${gh}:flags=area,format=gray`, '-frames:v', '1', '-f', 'rawvideo', '-'], {maxBuffer: 1 << 28}), [x, y] = richest(px, gw, gh, w, s);
  return `crop=${s}:${s}:${Math.max(0, x)}:${Math.max(0, Math.min(h - s, y))},scale=${side}:${side}`;
};
