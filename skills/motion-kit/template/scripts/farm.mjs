// Renders a 3D film (kit/lens.tsx) in several browsers at once. For machines without a graphics card, where one browser uses one core. Each browser
// builds the stage once and walks through runs of up to 24 frames. Frames on disk are kept, so a stopped run continues; --fresh starts over.
//   npm run farm <id> -- --samples 6 --res 0.4 --step 3           a motion draft             → out/<id>/draft.mp4
//   npm run farm <id> -- --samples 24 --res 0.6                   the finish, silent (sound: references/sound.md)        → out/<id>/farm.mp4
//   npm run farm <id> -- --samples 1 --res 0.5 --step 2           a drawn film's draft: with no 3D in the film, --res is the size of the picture
//   npm run review <id>                                           full size, every frame, silent, and a contact sheet     → out/<id>/review.mp4, contact.png
//     --redo 120-200 renders those frames again and keeps the rest: after a change to one shot only. With --redo-samples 60 they get more samples than the others:
//     for the shot where the shadow of a window falls in stripes on something smooth and near
//   npm run stray <id> [-- --file <video>]                        looks for single broken frames in a finished video (scripts/stray.mjs); farm and review do it by themselves
//   npm run peek <id> -- --frames 20,90,140 [--wordless]          stills on one sheet, in seconds                        → out/<id>/peek.jpg
//   npm run routes <id> -- --stills a:12,60 --stills c:20,70      two concepts or more as pictures: compositions <id>-a, <id>-c → out/<id>/routes.jpg, a row each
//   npm run gate <id> -- --frames 20,90,140                       the hero stills beside the bar for its kind of film    → out/<id>/gate.jpg
// The finish asks src/<id>/look.md first (scripts/look.mjs). --skip-look renders anyway; say so in the report.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {parseArgs} from 'node:util';
import {bundle} from '@remotion/bundler';
import {ensureBrowser, openBrowser, renderFrames, renderStill, selectComposition} from '@remotion/renderer';
import {differ, grey, H as GH, suspects, W as GW} from './stray.mjs';
import {atGate, barFor, judgeLook, kindOf, readLook, stillsOf, unread, uses3d} from './look.mjs';
import {busiest} from './crop.mjs';

const s = (d) => ({type: 'string', default: d}), b = {type: 'boolean', default: false};
const {positionals: [mode, id], values: v} = parseArgs({allowPositionals: true, options: {samples: s(''), res: s(''), workers: s('4'), step: s('1'), frames: s(''), cols: s('4'), redo: s(''), 'redo-samples': s(''), stills: {type: 'string', multiple: true, default: []}, fresh: b, wordless: b, 'skip-look': b, file: s('')}});
if (!['film', 'review', 'peek', 'gate', 'routes', 'check', 'stray'].includes(mode) || !id) {console.error('Usage: npm run <farm|peek|gate|routes> <id> -- [options]'); process.exit(1);}
const root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'out', id), review = mode === 'review', stills = ['peek', 'gate', 'routes'].includes(mode), step = Number(v.step);
const samples = Number(v.samples || (mode === 'peek' || mode === 'routes' ? 6 : mode === 'gate' ? 16 : 24)), res = Number(v.res || (mode === 'peek' || mode === 'routes' ? 0.4 : 0.6)), finish = mode === 'film' && step === 1 && samples >= 16;
// a drawn film has no samples and no canvas to make smaller: a draft of it is a smaller picture
const code = path.join(root, 'src', id), has3d = uses3d(code);
let scale = mode === 'film' && !finish && !has3d ? res : 1;
if (mode === 'routes' && v.stills.length < 2) {console.error('Compare two routes or more, two stills each: npm run routes <id> -- --stills a:12,60 --stills c:20,70. Each route is a composition, <id>-a and <id>-c; the film itself is one with a line: export const FILM_A = {...FILM, id: "<id>-a"}'); process.exit(1);}
if (stills && mode !== 'routes' && !v.frames) {console.error('Name the frames: --frames 20,90,140'); process.exit(1);}
if (mode === 'gate' && v.frames.split(',').length < 2) {console.error('The gate compares two to four of your stills: --frames 20,90,140'); process.exit(1);}
if (finish && !v['skip-look']) {const miss = readLook(root, id); if (miss.length) {console.error(`The look is not settled yet (references/direction.md § 5):\n- ${miss.join('\n- ')}`); process.exit(1);}}
fs.mkdirSync(out, {recursive: true});
// one farm for each film: a second one would write, and with --fresh delete, the frames of the first
if (!stills) {
  const lock = path.join(out, 'farm.lock'), alive = (p) => {try {process.kill(p, 0); return true;} catch (e) {return e.code === 'EPERM';}}, by = fs.existsSync(lock) ? Number(fs.readFileSync(lock, 'utf8')) : 0;
  if (by && alive(by)) {console.error(`A farm of ${id} is already running (process ${by}). Wait for it, or stop it: kill ${by}`); process.exit(1);}
  fs.writeFileSync(lock, String(process.pid)); process.on('exit', () => fs.rmSync(lock, {force: true}));
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130));
}
const chromiumOptions = {gl: process.env.MOTION_GL ?? (process.platform === 'linux' && !fs.existsSync('/dev/dri') ? 'swangle' : 'angle')}, quiet = {logLevel: 'error', timeoutInMilliseconds: 240000};
await ensureBrowser();
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const ffmpeg = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], {stdio: 'inherit'});
const five = (n) => String(n).padStart(5, '0'), started = Date.now(), secs = () => ((Date.now() - started) / 1000).toFixed(0);
const comp = (inputProps, id_ = id) => selectComposition({serveUrl, id: id_, inputProps, chromiumOptions, logLevel: 'error'});

/** `jobs`: [{frames, inputProps, composition, file(n)}]; one frame is a still, more are a run on one open page. */
const work = async (jobs, total, {step = Number(v.step), png = finish, still = 'png', onBrowserLog = () => {}} = {}) => {
  let done = 0;
  await Promise.all(Array.from({length: Math.min(Number(v.workers), jobs.length)}, async () => {
    const browser = await openBrowser('chrome', {chromiumOptions, logLevel: 'error'});
    while (jobs.length) {
      const {frames, inputProps, composition, file} = jobs.shift(), keep = (buf, n) => {fs.writeFileSync(`${file(n)}.part`, buf); fs.renameSync(`${file(n)}.part`, file(n));};
      if (frames.length === 1) keep((await renderStill({scale, serveUrl, composition, frame: frames[0], output: null, imageFormat: still, jpegQuality: still === 'jpeg' ? 95 : undefined, onBrowserLog, inputProps, chromiumOptions, puppeteerInstance: browser, ...quiet})).buffer, frames[0]);
      else await renderFrames({serveUrl, composition, imageFormat: png ? 'png' : 'jpeg', jpegQuality: png ? undefined : 95, outputDir: null, scale, frameRange: [frames[0], frames.at(-1)], everyNthFrame: step, inputProps, concurrency: 1, muted: true, chromiumOptions, puppeteerInstance: browser,
        onStart: () => {}, onFrameUpdate: () => {}, onFrameBuffer: keep, onBrowserLog, ...quiet});
      done += frames.length; const each = (Date.now() - started) / 1000 / done; console.log(`${done}/${total}, ${each.toFixed(2)} s a frame${done < total ? `, about ${Math.max(1, Math.round((each * (total - done)) / 60))} min left` : ''}`);
    }
    await browser.close({silent: true});
  }));
};

/** Draws the suspects of a film again (scripts/stray.mjs). `have(n)`: ffmpeg input of the frame as it is. Returns [frame, difference, the new picture] for those that came out different. */
const again = async (film, {frameOf = (i) => i, most = 40, limit, still, inputProps, composition}) => {
  const list = suspects(film, most), dir = path.join(out, 'stray'), file = (n) => path.join(dir, `${five(n)}.${still === 'png' ? 'png' : 'jpg'}`); if (!list.length) return {list, bad: []};
  fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true}); console.log(`${list.length} frames differ from both neighbours: drawing them again`);
  await work(list.map((i) => ({frames: [frameOf(i)], inputProps, composition, file})), list.length, {still});
  const one = GW * GH, bad = list.map((i) => {const n = frameOf(i); return [n, differ(film.subarray(i * one, (i + 1) * one), grey('-i', file(n))), file(n)];}).filter(([, d]) => d > limit);
  return {list, bad};
};

const inside = (n, c) => {if (!(n >= 0 && n < c.durationInFrames)) {console.error(`Frame ${n} does not exist: ${c.id} has frames 0 to ${c.durationInFrames - 1}`); process.exit(1);} return n;};
if (mode === 'routes') {
  let upright = 0; // upright pictures stand side by side, as large as the sheet allows
  const dir = path.join(out, 'routes'), jobs = [], strips = [], rows = v.stills.map((x) => {const [r, f] = x.split(':'); return {r: r.trim().toLowerCase(), f: (f ?? '').split(',').filter(Boolean).map(Number)};}), inputProps = {samples, res}; fs.mkdirSync(dir, {recursive: true});
  for (const {r, f} of rows) {for (const o of fs.readdirSync(dir)) if (o.startsWith(`${r}-`)) fs.rmSync(path.join(dir, o)); const composition = await comp(inputProps, `${id}-${r}`); if (composition.height > composition.width) upright = composition.width / composition.height; for (const n of f) jobs.push({frames: [inside(n, composition)], inputProps, composition, file: (k) => path.join(dir, `${r}-${five(k)}.png`)});}
  await work(jobs, jobs.length);
  // the same height for every route: none looks better for being bigger
  for (const {r, f} of rows) {const o = path.join(dir, `strip.${r}.jpg`); if (upright) {const h = Math.min(960, Math.floor(1800 / rows.reduce((s, x) => s + x.f.length, 0) / upright)); ffmpeg(...f.flatMap((n) => ['-i', path.join(dir, `${r}-${five(n)}.png`)]), '-filter_complex', `${f.map((_, i) => `[${i}]scale=-2:${h}[a${i}]`).join(';')};${f.map((_, i) => `[a${i}]`).join('')}${f.length > 1 ? `hstack=${f.length},` : 'null,'}pad=iw+16:ih:0:0:color=0x808080`, '-frames:v', '1', '-q:v', '2', o); strips.push(o); continue;} ffmpeg(...f.flatMap((n) => ['-i', path.join(dir, `${r}-${five(n)}.png`)]), '-filter_complex', `${f.map((_, i) => `[${i}]scale=-2:480[a${i}]`).join(';')};${f.map((_, i) => `[a${i}]`).join('')}${f.length > 1 ? `hstack=${f.length},` : 'null,'}scale='min(iw,1800)':-2,pad=1800:ih+16:0:0:color=0x808080`, '-frames:v', '1', '-q:v', '2', o); strips.push(o);}
  ffmpeg(...strips.flatMap((x) => ['-i', x]), '-filter_complex', `${upright ? 'hstack' : 'vstack'}=${strips.length}`, '-frames:v', '1', '-q:v', '2', path.join(out, 'routes.jpg'));
  console.log(`wrote ${path.relative(root, path.join(out, 'routes.jpg'))} in ${secs()} s. ${upright ? 'From the left' : 'Rows from the top'}: ${rows.map((x) => x.r).join(', ')}. Choose with the brief in hand: which one tells it best, not which one is most elaborate.`);
} else if (stills) {
  const want = v.frames.split(',').map(Number), dir = path.join(out, mode); fs.mkdirSync(dir, {recursive: true});
  const md = path.join(root, 'src', id, 'look.md'), text = fs.existsSync(md) ? fs.readFileSync(md, 'utf8') : '', kinds = mode === 'gate' ? (kindOf(text) === 'drawn' ? [false] : [false, true]) : [v.wordless], jobs = [], file = (w) => (n) => path.join(dir, `${five(n)}${w ? '-wordless' : ''}.png`);
  let shape; for (const wordless of kinds) {const inputProps = {samples, res, wordless}, composition = await comp(inputProps); shape = composition; for (const n of want) jobs.push({frames: [inside(n, composition)], inputProps, composition, file: file(wordless)});}
  await work(jobs, jobs.length);
  const sheet = path.join(out, `${mode}.jpg`), H = 620;
  if (mode === 'peek') ffmpeg(...want.flatMap((n) => ['-i', file(v.wordless)(n)]), '-filter_complex', `${want.map((_, i) => `[${i}]scale=-2:${H}[a${i}]`).join(';')};${want.map((_, i) => `[a${i}]`).join('')}concat=n=${want.length}:v=1:a=0,tile=${v.cols}x${Math.ceil(want.length / v.cols)}`, '-frames:v', '1', sheet);
  else {
    // yours; yours without the words (3D only: a drawn film is made of words); the bar; crops at 1:1, yours then the bar's
    const dirBar = path.join(root, 'gate', kindOf(text)), bar = barFor(fs.readdirSync(dirBar).filter((f) => f.endsWith('.jpg')).sort(), text).map((f) => path.join(dirBar, f)), sets = [...kinds.map((w) => want.map(file(w))), bar], W = 1800;
    const strip = (files, name, f) => {const o = path.join(dir, name); ffmpeg(...files.flatMap((x) => ['-i', x]), '-filter_complex', `${files.map((_, i) => `[${i}]${typeof f === 'function' ? f(files[i]) : f}[a${i}]`).join(';')};${files.map((_, i) => `[a${i}]`).join('')}hstack=${files.length},scale='min(iw,${W})':-2,pad=${W}:ih+16:(ow-iw)/2:0:color=0x808080`, '-frames:v', '1', o); return o;};
    const {width: cw, height: ch} = shape, mine = ch > cw ? Math.min(900, Math.floor((W / want.length) * (ch / cw))) : H, parts = sets.map((x, i) => strip(x, `row${i}.png`, `scale=-2:${i < kinds.length ? mine : H}`)); parts.push(strip([want[0], want.at(-1)].map(file(false)).concat(bar.slice(0, 2)), 'row3.png', (x) => busiest(x, 450)));
    parts.push(strip(want.map(file(false)), 'row4.png', 'scale=-2:120')); // as small as in a feed
    ffmpeg(...parts.flatMap((x) => ['-i', x]), '-filter_complex', `vstack=${parts.length}`, '-frames:v', '1', '-q:v', '2', sheet);
    console.log(`Rows: your stills;${kinds.length > 1 ? ' the same without words;' : ''} the bar; 1:1 crops, two of yours then two of the bar; yours as small as in a feed. Look, then answer the Hero list in look.md.`);
    // answers given before there was a picture describe the plan: kept, and compared when the finish starts
    const first = path.join(out, 'look-at-first-gate.md'); if (!fs.existsSync(first)) fs.writeFileSync(first, text); for (const x of unread(text, fs.readFileSync(first, 'utf8'))) console.log(x.replace('<id>', id));
    // said now, not when the finish refuses to start
    const early = atGate(judgeLook(text, {drawn: stillsOf(root, id)})); if (early.length) console.log(`Still open in look.md:\n- ${early.join('\n- ')}`);
  }
  console.log(`wrote ${path.relative(root, sheet)} in ${secs()} s`);
} else if (mode === 'check') {
  // the frames and text boxes for `npm run check` (render.mjs judges them): every tenth of a second, a 3D stage drawn quickly
  const inputProps = {samples: 1, res: 0.5, ...JSON.parse(process.env.MOTION_PROPS ?? '{}'), probe: true}, composition = await comp(inputProps), {width, height, fps, durationInFrames} = composition, step = Math.max(1, Math.round(fps / 10)), dir = path.join(out, 'check'), boxes = {};
  const [a, z] = v.frames ? v.frames.split('-').map(Number) : [0, durationInFrames - 1]; if (!(z >= a)) {console.error('check wants a range: --frames 760-830'); process.exit(1);} inside(a, composition); inside(z, composition);
  fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
  // Remotion echoes the page's console; keep the probe's lines out of the terminal
  for (const o of [process.stdout, process.stderr]) {const w = o.write.bind(o); o.write = (c, ...x) => (String(c).includes('PROBE {') ? true : w(c, ...x));}
  const all = Array.from({length: Math.floor((z - a) / step) + 1}, (_, i) => a + i * step), long = Math.max(2, Math.min(24, Math.ceil(all.length / Number(v.workers)))), jobs = []; for (let i = 0; i < all.length; i += long) jobs.push({frames: all.slice(i, i + long), inputProps, composition, file: (n) => path.join(dir, `${five(n)}.png`)});
  await work(jobs, all.length, {step, png: true, onBrowserLog: ({text}) => {if (text.startsWith('PROBE ')) {const p = JSON.parse(text.slice(6)); boxes[p.f] = p.t;}}});
  fs.writeFileSync(path.join(dir, 'boxes.json'), JSON.stringify({W: width, H: height, fps, durationInFrames, step, part: all.length < Math.ceil(durationInFrames / step), all, boxes}));
} else if (mode === 'stray') {
  const video = v.file ? path.resolve(v.file) : ['farm.mp4', 'master.mp4', 'review.mp4'].map((n) => path.join(out, n)).filter((p) => fs.existsSync(p)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0]; if (!video || !fs.existsSync(video)) {console.error(`No video of ${id} yet: npm run review ${id}`); process.exit(1);}
  const [wide, num, den] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,r_frame_rate', '-of', 'csv=p=0', video]).toString().trim().split(/[,/]/).map(Number);
  const inputProps = v.samples ? {samples, res} : JSON.parse(process.env.MOTION_PROPS ?? '{}'), composition = await comp(inputProps), every = Math.round(composition.fps / (num / (den || 1)));
  scale = wide / composition.width; // a letter drawn at another size is another picture
  const {list, bad} = await again(grey('-i', video), {frameOf: (i) => i * every, limit: 14, still: 'png', inputProps, composition});
  console.log(bad.length ? `${bad.length} broken frame${bad.length > 1 ? 's' : ''} in ${path.relative(root, video)}: ${bad.map(([n, d]) => `${n} (${d.toFixed(0)} grey levels from a new picture of it, ${path.relative(root, path.join(out, 'stray', five(n)))}.png)`).join(', ')}. Look, then render those frames again: npm run farm ${id} -- --redo ${bad[0][0]}-${bad[0][0]}` : `${path.relative(root, video)}: ${list.length} suspects drawn again, none broken (${secs()} s)`);
  process.exitCode = bad.length ? 1 : 0;
} else {
  // the review is the film as it is (its own samples), and always new
  const inputProps = review ? JSON.parse(process.env.MOTION_PROPS ?? '{}') : {samples, res}, composition = await comp(inputProps), dir = path.join(out, review ? 'review' : `farm-${samples}-${res}`), file = (n) => path.join(dir, `${five(n)}.png`);
  if (v.fresh || review) fs.rmSync(dir, {recursive: true, force: true, maxRetries: 5, retryDelay: 200}); fs.mkdirSync(dir, {recursive: true});
  if (v.redo) {const [a, z] = v.redo.split('-').map(Number); if (!(z >= a)) throw new Error('--redo wants a range of frames: --redo 120-200'); for (let n = a; n <= z; n++) fs.rmSync(file(n), {force: true});}
  // frames of another --step are older than what is redone: mixed, they make a film of two versions, and `stray` then accuses dozens of good frames
  const mark = path.join(dir, 'step'), was = fs.existsSync(mark) ? Number(fs.readFileSync(mark, 'utf8')) : step;
  if (v.redo && was !== step) {console.error(`The frames in ${path.relative(root, dir)} were made with --step ${was}. Redo with --step ${was}, or start this version over: --step ${step} --fresh`); process.exit(1);}
  fs.writeFileSync(mark, String(step));
  if (v['redo-samples'] && !v.redo) throw new Error('--redo-samples goes with --redo 120-200');
  const all = Array.from({length: Math.ceil(composition.durationInFrames / step)}, (_, i) => i * step), todo = all.filter((n) => !fs.existsSync(file(n))), runs = [];
  const long = Math.min(24, Math.ceil(todo.length / Number(v.workers)));
  for (const n of todo) {const r = runs.at(-1); if (r && r.length < long && n === r.at(-1) + step) r.push(n); else runs.push([n]);}
  const more = v.redo && v['redo-samples'] ? {...inputProps, samples: Number(v['redo-samples'])} : inputProps, better = more === inputProps ? composition : await comp(more);
  await work(runs.map((frames) => ({frames, inputProps: more, composition: better, file})), todo.length);
  const list = path.join(dir, 'list.txt'); fs.writeFileSync(list, all.map((n) => `file '${five(n)}.png'`).join('\n'));
  if (finish || review) {
    const {bad} = await again(grey('-f', 'concat', '-safe', '0', '-i', list), {most: finish && !has3d ? 40 : 12, limit: 10, still: finish ? 'png' : 'jpeg', inputProps, composition}); for (const [n, , f] of bad) fs.copyFileSync(f, file(n));
    if (!bad.length) console.log('None of them was broken.');
    if (bad.length) console.log(`Broken frames replaced: ${bad.map(([n]) => n).join(', ')}. ${bad.length > 3 ? 'That many is not chance: something in the film is not a function of the frame (a random number, a font or an image that arrives late). Find it.' : 'Look at each beside its neighbours.'}`);
  }
  const target = path.join(out, review ? 'review.mp4' : finish ? 'farm.mp4' : 'draft.mp4');
  ffmpeg('-r', String(composition.fps / step), '-f', 'concat', '-safe', '0', '-i', list, '-r', String(composition.fps / step), '-c:v', 'libx264', '-crf', '16', '-preset', finish ? 'slow' : 'veryfast', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', target);
  if (review) {
    ffmpeg('-i', target, '-vf', `select='not(mod(n\\,10))',scale=338:-1,tile=4x${Math.ceil(all.length / 40)}`, '-frames:v', '1', path.join(out, 'contact.png')); fs.rmSync(dir, {recursive: true, force: true, maxRetries: 5, retryDelay: 200});
    console.log(`wrote out/${id}/review.mp4 and contact.png in ${secs()} s. This cut is silent. Check it next: npm run check ${id}, npm run jumps ${id} and npm run energy ${id}`);
  } else console.log(`wrote ${path.relative(root, target)} in ${secs()} s. Next: npm run jumps ${id} -- --file ${path.relative(root, target)}${finish ? '' : ` and, for broken frames, npm run stray ${id} -- --file ${path.relative(root, target)}${has3d ? ` --samples ${samples} --res ${res}` : ''}`}${finish ? '. Then one fresh reviewer sees this file before it is delivered (references/review.md § 7).' : ''}`);
}
