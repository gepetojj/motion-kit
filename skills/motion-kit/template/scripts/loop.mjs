// A film that runs for ever beside something else (a login panel, the head of a site): is its seam invisible, and the files a page needs.
//   npm run loop <id> [-- --file out/<id>/farm.mp4] [--width 1080]     → out/<id>/seam.jpg, loop.webm (AV1), loop-hevc.mp4, loop.mp4 (H.264), poster.webp. Silent on purpose: a page may not start a sound.
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
/** `steps`: the change from each frame to the next near the seam; `seam`: from the last frame to the first. */
export const judgeSeam = (steps, seam) => {const m = med(steps);
  if (seam > Math.max(m * 2, m + 0.6)) return {ok: false, why: `the picture jumps: ${seam.toFixed(2)} from the last frame to the first, ${m.toFixed(2)} between its neighbours. Every movement has to be back where it began after exactly the length of the film`};
  if (m > 0.3 && seam < m * 0.25) return {ok: false, why: `the first frame is shown twice (${seam.toFixed(2)} against ${m.toFixed(2)}): the film is one frame too long. The last frame is the one before the first`};
  return {ok: true, why: `seam ${seam.toFixed(2)}, its neighbours ${m.toFixed(2)}`};};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), id = a[0], opt = (k) => {const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined;}, out = path.join(process.cwd(), 'out', id ?? '');
  const file = opt('--file') ?? ['farm.mp4', 'master.mp4', 'review.mp4'].map((n) => path.join(out, n)).filter((p) => fs.existsSync(p)).sort((x, y) => fs.statSync(y).mtimeMs - fs.statSync(x).mtimeMs)[0];
  if (!id || !file || !fs.existsSync(file)) {console.error('Usage: npm run loop <id> [-- --file <video>] [--width 1080]'); process.exit(1);}
  const W = 320, H = 320, N = W * H, r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], {maxBuffer: 2 ** 31 - 1}).stdout, n = r.length / N, diff = (i, j) => {let s = 0; for (let k = 0; k < N; k++) s += Math.abs(r[i * N + k] - r[j * N + k]); return s / N;};
  const at = [n - 5, n - 4, n - 3, n - 2, 0, 1, 2, 3], {ok, why} = judgeSeam(at.map((i) => diff(i, i + 1)), diff(n - 1, 0)), ff = (...x) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...x], {stdio: ['ignore', 'inherit', 'ignore']});
  ff('-i', file, '-vf', `select='${[n - 3, n - 2, n - 1, 0, 1, 2].map((i) => `eq(n\\,${i})`).join('+')}',scale=300:-2,tile=6x1`, '-fps_mode', 'passthrough', '-frames:v', '1', path.join(out, 'seam.jpg'));
  console.log(`${ok ? 'ok' : 'FAIL'} ${why}. Look at out/${id}/seam.jpg too: frames 0, 1, 2, then the last three.`); if (!ok) process.exit(1);
  const wide = opt('--width'), size = `${wide ? `scale=${wide}:-2:flags=lanczos,` : ''}format=`, tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-an'];
  const make = (name, ...x) => {try {ff('-i', file, ...x, ...tags, path.join(out, name)); console.log(`${name}: ${(fs.statSync(path.join(out, name)).size / 1e6).toFixed(2)} MB`);} catch {fs.rmSync(path.join(out, name), {force: true}); console.log(`${name}: this ffmpeg cannot make it`);}};
  make('loop.webm', '-vf', `${size}yuv420p10le`, '-c:v', 'libsvtav1', '-preset', '8', '-crf', '32'); // 10 bits: dark grounds without bands
  make('loop-hevc.mp4', '-vf', `${size}yuv420p10le`, '-c:v', 'libx265', '-preset', 'medium', '-crf', '25', '-tag:v', 'hvc1', '-x265-params', 'log-level=error', '-movflags', '+faststart');
  make('loop.mp4', '-vf', `${size}yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-movflags', '+faststart');
  make('poster.webp', '-vf', `${size}yuv420p`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82');
}
