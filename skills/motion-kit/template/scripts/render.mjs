// Renders a video for review or for posting (references/build.md § Commands). One bundle per run, then:
//
//   npm run stills <id>     every frame in STILLS, at scale 1          out/<id>/stills/<frame>.png
//   npm run review <id>     a silent cut at scale 1, and a contact sheet out/<id>/review.mp4, contact.png
//   npm run master <id>     scale 2, CRF 10, BT.709, silent              out/<id>/master.mp4, thumbnail.png
//   npm run x <id>          a lanczos downscale to 1080 on the short side for posting out/<id>/x.mp4 (needs ffmpeg and a master)
//   npm run jumps <id>      the jump check on the review cut (or --file), with CUTS from timing.ts as planned cuts
//   npm run check <id>      can the text be read: contrast, cut by the frame, time on screen, safe area; -- --frames 760-830 for the part you changed
//   npm run energy <id>     the rhythm of the review cut (or --file) against the reference named in timing.ts LIKE (or --like)
//   npm run cuts <id>       both sides of every cut in CUTS, large               out/<id>/cuts.jpg
//   npm run frames <id>     every frame as PNG with alpha (with MOTION_PROPS='{"only":"ui"}': the UI masks meshfit.py reads)
//                                                                         out/<id>/frames-<props>/element-000.png …
//
// <id> is the composition id and its folder under src/. The stills and the thumbnail come from src/<id>/timing.ts.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {bundle} from '@remotion/bundler';
import {onVideo} from './steps.mjs';
import {homeOf, readLook, uses3d} from './look.mjs';
import {ensureBrowser, renderFrames, renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const [mode, id] = process.argv.slice(2);
const MODES = ['stills', 'review', 'master', 'x', 'jumps', 'energy', 'frames', 'check', 'cuts'];
if (!MODES.includes(mode) || !id) {
  console.error(`Usage: node --experimental-strip-types scripts/render.mjs <${MODES.join('|')}> <id>`);
  process.exit(1);
}
const root = process.cwd();
const out = path.join(root, 'out', id);
fs.mkdirSync(out, {recursive: true});
if (!fs.existsSync(path.join(root, 'src', id, 'timing.ts'))) {console.error(`no src/${id}/timing.ts: <id> is the film's folder under src/ and its composition id. A second version (60 fps) needs a folder with a timing.ts of its own (references/build.md § Commands)`); process.exit(1);}
const timing = await import(pathToFileURL(path.join(root, 'src', id, 'timing.ts')).href);
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], {stdio: 'inherit'});

if (mode === 'review') {execFileSync('node', [path.join(root, 'scripts', 'farm.mjs'), 'review', id, ...process.argv.slice(4)], {stdio: 'inherit'}); process.exit(0);} // several browsers at once

if (mode === 'check') {
  // Sampled frames with the probe on, from several browsers (farm.mjs): the text boxes come from the page, the contrast from the pixels.
  execFileSync('node', [path.join(root, 'scripts', 'farm.mjs'), 'check', id, ...process.argv.slice(4)], {stdio: 'inherit'});
  const {contrast, judge, readRgb} = await import(pathToFileURL(path.join(root, 'scripts', 'check.mjs')).href);
  const {safeFor} = await import(pathToFileURL(path.join(root, 'src', 'kit', 'safe.ts')).href);
  const dir = path.join(out, 'check'), {W, H, fps, durationInFrames, step, part, all, boxes} = JSON.parse(fs.readFileSync(path.join(dir, 'boxes.json'), 'utf8'));
  const samples = all.map((f) => {
    if (!boxes[f]) throw new Error(`check: no probe line for frame ${f}: is the film wrapped with withProbe in Root.tsx?`);
    const px = readRgb(path.join(dir, `${String(f).padStart(5, '0')}.png`));
    return {f, t: boxes[f].map((b) => ({...b, contrast: contrast(px, W, H, [b.x, b.y, b.w, b.h])}))};
  });
  fs.rmSync(dir, {recursive: true, force: true});
  const {fails, warns} = judge(samples, {W, H, fps, step, part, safe: safeFor(W, H)});
  console.log(`${samples.length} frames read of ${durationInFrames}: ${fails.length} fail${fails.length === 1 ? '' : 's'}, ${warns.length} warning${warns.length === 1 ? '' : 's'}${part ? ' (a part only: the whole film is checked once more before delivery)' : ''}`);
  if (!samples.some((x) => x.t.length)) console.log('NOT CHECKED: no text found. words() and litPanel() in a 3D scene are read; words painted on an object need userData.read (src/kit/scenetext.ts), or your own eye.');
  for (const x of fails) console.log(`FAIL ${x}`);
  for (const x of warns) console.log(`warn ${x}`);
  process.exit(fails.length ? 1 : 0);
}

if (mode === 'jumps' || mode === 'energy') {
  // Planned hard cuts come from timing.ts, so nobody types the list by hand.
  const at = process.argv.indexOf('--file');
  const video = at > 0 ? process.argv[at + 1] : ['review.mp4', 'farm.mp4'].map((n) => path.join(out, n)).filter((p) => fs.existsSync(p)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0] ?? path.join(out, 'review.mp4');
  if (!fs.existsSync(video)) throw new Error(`No ${video} yet: npm run review ${id}`);
  // Jumps skips the planned cuts, the designed steps (a number landing) and the transitions' frame ranges; energy compares with LIKE.
  const spans = (timing.TRANSITIONS ?? []).flatMap(([a, b]) => Array.from({length: b - a + 1}, (_, i) => a + i));
  // a draft (farm --step 2) has fewer frames a second than the film
  const [num, den] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', video]).toString().trim().split('/').map(Number), rate = num / (den || 1), planned = timing.FPS ?? 30;
  const cuts = onVideo([...(timing.CUTS ?? []), ...(timing.STEPS ?? []), ...spans], planned, rate).join(',');
  const script = path.join(root, 'scripts', mode === 'jumps' ? 'frame-jumps.mjs' : 'rhythm.mjs');
  try {
    // The video's own frame rate, so a second of dead time and the end card's hold mean a second at any fps.
    const fps = String(rate);
    const like = process.argv.indexOf('--like') > 0 ? process.argv[process.argv.indexOf('--like') + 1] : timing.LIKE;
    const lit = uses3d(homeOf(root, id));
    const extra = mode === 'energy' ? [...(lit ? ['--lit'] : []), '--fps', fps, '--hold-end', String(Math.round(((timing.HOLD_END ?? planned) * rate) / planned)), ...(like ? ['--like', like] : [])] : cuts ? ['--scripted', cuts] : [];
    execFileSync('node', [script, video, ...extra], {stdio: 'inherit'});
  } catch (e) {
    if (e.status == null) console.error(`${mode} ${id}: ${e.message}`); // the check itself has already said what it found
    process.exit(1);
  }
  process.exit(0);
}

if (mode === 'cuts') {
  // Both sides of every cut, large: what stands round the subject before it stands there after it (references/review.md § 3).
  const at = process.argv.indexOf('--file'), video = at > 0 ? process.argv[at + 1] : ['review.mp4', 'farm.mp4', 'draft.mp4'].map((n) => path.join(out, n)).filter((p) => fs.existsSync(p)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
  if (!video || !fs.existsSync(video)) {console.error(`No video of ${id} yet: npm run review ${id}`); process.exit(1);}
  const cuts = timing.CUTS ?? []; if (!cuts.length) {console.log('No CUTS in timing.ts: one take, nothing to compare.'); process.exit(0);}
  const [w, h, num, den] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', video]).toString().trim().split(/[,/]/).map(Number), rate = num / (den || 1), fps = timing.FPS ?? 30, tall = h > w, cols = tall ? 2 : 1;
  const firsts = onVideo(cuts, fps, rate), pick = firsts.flatMap((f) => [f - 1, f]);
  ffmpeg('-i', video, '-vf', `select='${pick.map((f) => `eq(n\\,${f})`).join('+')}',scale=${tall ? 440 : 880}:-2,tile=2x1:padding=6:color=0x808080,tile=${cols}x${Math.ceil(cuts.length / cols)}:padding=22:margin=10:color=0x808080`, '-fps_mode', 'passthrough', '-frames:v', '1', '-q:v', '2', path.join(out, 'cuts.jpg'));
  console.log(`wrote out/${id}/cuts.jpg: the last frame before and the first after each cut (${cuts.join(', ')}). In each pair: is the same thing in the same light, are its neighbours still there, does it move the same way, and does anything stand in the picture that did not come into it?`);
  process.exit(0);
}

if (mode === 'x') {
  const master = path.join(out, 'master.mp4');
  if (!fs.existsSync(master)) throw new Error(`No master yet: npm run master ${id}`);
  // Feeds re-encode to about 1080 on the short side, so they get a lanczos downscale rather than the master, in the film's own shape. Films are silent; a sound the film carries itself is copied, not encoded again.
  ffmpeg('-i', master, '-vf', "scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1080,-2)':flags=lanczos,setsar=1", '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-profile:v', 'high',
    '-level', '4.2', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-g', '120', '-c:a', 'copy', '-movflags', '+faststart', path.join(out, 'x.mp4'));
  console.log(`wrote ${path.relative(root, path.join(out, 'x.mp4'))}`);
  process.exit(0);
}

if (mode === 'master' && !process.argv.includes('--skip-look')) {
  const miss = readLook(root, id);
  if (miss.length) {console.error(`The look is not settled yet (references/direction.md § 5; --skip-look renders anyway, and the report says so):\n- ${miss.join('\n- ')}`); process.exit(1);}
}

// One render at a time on this machine, whatever project or agent starts it (a machine froze with parallel renders):
// a slot directory in the system temp folder, freed on exit or when its process is gone. MOTION_SLOTS raises it.
const SLOTS = Number(process.env.MOTION_SLOTS ?? 1), CONC = Number(process.env.MOTION_CONC ?? 3);
const slotDir = path.join(os.tmpdir(), 'motion-kit-slots');
fs.mkdirSync(slotDir, {recursive: true});
let slot = null;
while (slot === null) {
  for (let i = 0; i < SLOTS && slot === null; i++) {
    const d = path.join(slotDir, `s${i}`);
    try { fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'pid'), String(process.pid)); slot = d; } catch {
      try { process.kill(Number(fs.readFileSync(path.join(d, 'pid'), 'utf8')), 0); } catch { fs.rmSync(d, {recursive: true, force: true}); }
    }
  }
  if (slot === null) { console.log('waiting for the render slot'); await new Promise((r) => setTimeout(r, 3000)); }
}
const release = () => { try { fs.rmSync(slot, {recursive: true, force: true}); } catch {} };
process.on('exit', release);
process.on('SIGINT', () => { release(); process.exit(1); });
process.on('SIGTERM', () => { release(); process.exit(1); });
// MOTION_PROPS='{"only":"ui"}' renders a variant (a scene without ground or light, for measuring).
const inputProps = JSON.parse(process.env.MOTION_PROPS ?? '{}');
// 3D (lens.tsx) needs WebGL: the graphics card on a Mac or Windows, the software renderer on a Linux machine without one. MOTION_GL overrides.
const chromiumOptions = {gl: process.env.MOTION_GL ?? (process.platform === 'linux' && !fs.existsSync('/dev/dri') ? 'swangle' : 'angle')};

await ensureBrowser();
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const composition = await selectComposition({serveUrl, id, inputProps});
const started = Date.now();
const done = (file) => console.log(`wrote ${path.relative(root, file)} in ${((Date.now() - started) / 1000).toFixed(1)} s`);

if (mode === 'stills') {
  const dir = path.join(out, 'stills');
  fs.mkdirSync(dir, {recursive: true});
  // MOTION_STILLS=10,40,80 renders those frames instead of STILLS (measurement sweeps).
  const frames = process.env.MOTION_STILLS ? process.env.MOTION_STILLS.split(',').map(Number) : timing.STILLS;
  for (const frame of frames) {
    const file = path.join(dir, `${String(frame).padStart(4, '0')}.png`);
    await renderStill({serveUrl, composition, frame, output: file, scale: 1, inputProps, chromiumOptions});
    done(file);
  }
}

if (mode === 'frames') {
  const tag = Object.entries(inputProps).map(([k, v]) => `${k}-${v}`).join('_') || 'all';
  const dir = path.join(out, `frames-${tag}`);
  fs.mkdirSync(dir, {recursive: true});
  await renderFrames({serveUrl, composition, imageFormat: 'png', outputDir: dir, inputProps, concurrency: CONC, chromiumOptions,
    onStart: () => {}, onFrameUpdate: () => {}});
  done(dir);
}

if (mode === 'master') {
  const file = path.join(out, 'master.mp4');
  await renderMedia({serveUrl, composition, codec: 'h264', outputLocation: file, scale: 2, crf: 10, pixelFormat: 'yuv420p', colorSpace: 'bt709',
    x264Preset: 'slow', muted: true, concurrency: CONC, inputProps, chromiumOptions, onProgress: ({progress}) => process.stdout.write(`\r${Math.round(progress * 100)}%`)});
  process.stdout.write('\n');
  done(file);
  const thumb = path.join(out, 'thumbnail.png');
  await renderStill({serveUrl, composition, frame: timing.THUMBNAIL, output: thumb, scale: 2, inputProps, chromiumOptions});
  done(thumb);
  release();
  try {execFileSync('node', [path.join(root, 'scripts', 'farm.mjs'), 'stray', id, '--file', file], {stdio: 'inherit'});} catch {process.exit(1);}
}
