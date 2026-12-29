// Puts a track made elsewhere (references/sound.md) on a finished, silent film. The picture is copied, never rendered or encoded again, and the silent file stays.
//   npm run sound <id> -- track.wav [--file out/<id>/master.mp4]      → out/<id>/master-sound.mp4
// The track is brought to -14 LUFS under -1.5 dBTP with one gain, so its dynamics stay; a limiter holds only the peaks. Shorter than the film: silence at the end. Longer: cut, with a short fade.
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const LOUD = -14, PEAK = -1.5;
export const measure = (f) => {const s = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8'}).stderr.split('Summary:').at(-1), n = (re) => Number(s.match(re)?.[1]); return {I: n(/I:\s+(-?[\d.]+) LUFS/), peak: n(/Peak:\s+(-?[\d.]+) dBFS/)};};
const seconds = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

/** Joins `track` to `video` in `target`. Returns the levels before and after. */
export function join(track, video, target) {
  const start = measure(track); if (!Number.isFinite(start.I) || start.I < -60) throw new Error(`${track} is silent or cannot be read`);
  const long = seconds(video), cut = seconds(track) > long + 0.05, tail = cut ? `,afade=t=out:st=${Math.max(0, long - 0.6).toFixed(3)}:d=0.6` : '';
  let gain = LOUD - start.I, now;
  // measured on the finished file: the AAC encoder raises peaks a little
  for (let i = 0; i < 4; i++) {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', track, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=0.75:level=disabled:attack=3:release=60,aresample=48000${tail},apad`, '-t', String(long), '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', target]);
    now = measure(target); if (Math.abs(now.I - LOUD) <= 0.2) break; gain += LOUD - now.I;
  }
  return {start, now, cut, ok: Math.abs(now.I - LOUD) <= 0.5 && now.peak <= PEAK};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [id, track] = process.argv.slice(2), at = process.argv.indexOf('--file'), out = path.join(process.cwd(), 'out', id ?? '');
  const video = at > 0 ? process.argv[at + 1] : ['master.mp4', 'farm.mp4'].map((n) => path.join(out, n)).filter((p) => fs.existsSync(p)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
  if (!id || !track || track.startsWith('--') || !video || !fs.existsSync(video) || !fs.existsSync(track)) {console.error('Usage: npm run sound <id> -- track.wav [--file <video>], with a finished film in out/<id>/ (npm run master <id>)'); process.exit(1);}
  const target = video.replace(/\.\w+$/, '-sound.mp4'), {start, now, cut, ok} = join(track, video, target);
  console.log(`wrote ${path.relative(process.cwd(), target)}: ${now.I} LUFS, true peak ${now.peak} dBFS (the track was ${start.I} LUFS)${cut ? '; the track was longer than the film and was cut with a fade' : ''}. ${path.basename(video)} stays silent. Somebody has to listen to it before it goes out.`);
  if (!ok) {console.error(`Not at ${LOUD} LUFS under ${PEAK} dBTP: the track has peaks far above its body. Ask for a version with a steadier level.`); process.exit(1);}
}
