// UI on screen: the cursor, cards, pills and the entry helpers that move them. Every value is a pure function of the frame.
// Defaults come from references/ui.md and references/library/ai-studio-voice/measurements.md (quoted as `lib ai-studio-voice`).
// Coordinates: every box is {x, y, w, h} with (x, y) its top-left corner, in the world of the scene (put a <Camera> around it).
import type {CSSProperties, ReactNode} from 'react';
import {clamp, decay, IO, key, lerp, OUT} from './core';
import {inter, measure} from './fonts';
import {useWidths} from './type';
import {mix, parse} from './palette';
import {useTheme} from './theme';

const box = (x: number, y: number, w: number, h: number): CSSProperties => ({position: 'absolute', left: x, top: y, width: w, height: h});
/** Inter's baseline below the top of a lineHeight-1 box, and its cap height, in em (hhea 1984/2478; OS/2 capHeight 1490/2048). */
const INTER_BASE = 0.86377, INTER_CAP = 0.727;
/** Top of a lineHeight-1 text box whose capitals are centred on `cy`. Centre labels by their caps, never by the box. */
const capTop = (cy: number, size: number) => cy + (INTER_CAP * size) / 2 - INTER_BASE * size;

/* ================================================================================================================================
 * Interaction curves (shared by Card, Pill and the cursor)
 * ============================================================================================================================== */

/**
 * Hover amount 0 → 1 for a control the cursor reaches at frame `on` (and leaves at `off`, if given).
 * Shape from the reference: lib ai-studio-voice: card hover s2 417–434 (0.25 at +3, 0.5 at +5, 0.75 at +7, 0.88 at +9, 0.97 at +13).
 * `dur` stretches it: the pill hover (S3 610–624) is the same shape over ~14 frames (dur 1.4).
 * Usage: `<Card hover={hoverAt(f, 40)} />`.
 */
export function hoverAt(f: number, on: number, off = Infinity, dur = 1) {
  // lib ai-studio-voice: card hover table s2 417–434, normalised to its start
  const H: [number, number][] = [[0, 0], [3, 0.25], [5, 0.5], [7, 0.75], [9, 0.88], [13, 0.97], [17, 1]];
  const inn = key((f - on) / dur, H);
  if (f < off) return inn;
  // invented: leaving mirrors the arrival but twice as fast (exits are shorter than arrivals, motion.md)
  return inn * (1 - key((f - off) / dur, H.map(([t, v]) => [t / 2, v] as [number, number])));
}

/**
 * Press depth 0 → 1 → 0 for a click at frame `at` (the cursor's click frame). Scale the control by `1 - 0.035·depth`.
 * lib ai-studio-voice: card press s2 428–443: scale 1 → 0.975 (+3) → 0.964 (+6) → 0.966 (+9) → 0.98 (+12) → 1 (+15); depth = (1 − s)/0.036.
 * Usage: `<Card press={pressAt(f, 52)} />`.
 */
export function pressAt(f: number, at: number) {
  // lib ai-studio-voice: s2 press table, as depth
  return key(f - at, [[0, 0], [3, 0.69], [6, 1], [9, 0.94], [12, 0.56], [15, 0]]);
}

/* ================================================================================================================================
 * Cursor
 * ============================================================================================================================== */

// lib ai-studio-voice (clone lib.tsx CUR_IN): the white core traced from the reference's pixels at frame 425, molde units.
const CUR_IN = 'M7 8 L154 156.5 L67.5 159 L7 215 Z';
/** Hotspot (the core's tip) in molde units: (x, y) of <Cursor> lands here. */
const CUR_TIP = [7, 8] as const;

/**
 * Cursor — the reference's pointer: a white core (#fefefe) inside a 32-unit blue outline (#3e81f8, rounded joins), a "navigation
 * arrow" that points up at rot 22°.
 * Defaults: s 0.56 (lib ai-studio-voice: scale ~0.52–0.6 in a normal shot), rot 22° (lib: clone s3-cursor table, the upright arrow),
 * press dips the scale by 13% at depth 1 (lib: dips 10–15%), colours lib ai-studio-voice cursor.
 * (x, y) is the hotspot: the tip of the white core, where the click lands. `outline`: the blue ring only (lib S6 1394–1447, used over
 * an icon). `color`/`core` recolour it (default: the theme's; on a light
 * ground an ink arrow with a white edge). One cursor design per film.
 * Usage: `const c = cursorAt(f, STOPS, [52]); <Cursor {...c}/>`.
 */
export function Cursor({x, y, s = 0.56, rot = 22, press = 0, o = 1, outline = false, color: colorIn, core: coreIn, style}: {
  x: number; y: number; s?: number; rot?: number; press?: number; o?: number; outline?: boolean; color?: string; core?: string; style?: CSSProperties;
}) {
  const theme = useTheme(), color = colorIn ?? theme.cursorEdge, core = coreIn ?? theme.cursorCore;
  if (o <= 0.001) return null;
  // lib ai-studio-voice: click dip 10–15% (1.24 → 0.89 → 1.24 in a close-up is 28%; a normal shot reads 13%)
  const k = s * (1 - 0.13 * clamp(press));
  const id = `cur-hole-${Math.round(x * 10)}-${Math.round(y * 10)}`;
  return (
    <svg width={260} height={320} viewBox="-60 -60 260 320" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o, transformOrigin: '0 0', filter: theme.light ? 'drop-shadow(0 6px 14px rgba(0,0,0,0.28))' : undefined,
      transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${k}) translate(${-CUR_TIP[0] - 60}px, ${-CUR_TIP[1] - 60}px)`, ...style}}>
      {outline ? (
        <>
          <mask id={id} maskUnits="userSpaceOnUse" x={-60} y={-60} width={260} height={320}><rect x={-60} y={-60} width={260} height={320} fill="#fff"/><path d={CUR_IN} fill="#000"/></mask>
          {/* lib ai-studio-voice: outline 32 units outside the core = stroke 64 centred on the core's edge */}
          <path d={CUR_IN} fill={color} stroke={color} strokeWidth={64} strokeLinejoin="round" mask={`url(#${id})`}/>
        </>
      ) : (
        <><path d={CUR_IN} fill={color} stroke={color} strokeWidth={64} strokeLinejoin="round"/><path d={CUR_IN} fill={core}/></>
      )}
    </svg>
  );
}

/** A cursor rest or waypoint: be at (x, y) at frame f. Optional scale, rotation and opacity at that stop. */
export type CursorStop = {f: number; x: number; y: number; s?: number; rot?: number; o?: number};

/**
 * Where the cursor is at frame f: glides between stops on the in-out curve (motion.md: cursor glide IO), holds at the ends.
 * Two stops at the same place make a rest. `clicks` are click frames: each dips the scale over 8 frames (3 down, 5 back;
 * lib ai-studio-voice: dip 10–15% and return; task spec ~8 frames). Returns props for <Cursor>.
 * Usage: `cursorAt(f, [{f: 0, x: 1500, y: 900, o: 0}, {f: 4, x: 1500, y: 900}, {f: 30, x: 980, y: 560}, {f: 60, x: 980, y: 560}, {f: 64, x: 980, y: 560, o: 0}], [40])`.
 */
export function cursorAt(f: number, stops: CursorStop[], clicks: number[] = []) {
  const ch = (pick: (s: CursorStop) => number) => key(f, stops.map((st) => [st.f, pick(st)] as [number, number]), IO);
  const press = clicks.reduce((m, c) => Math.max(m, key(f - c, [[0, 0], [3, 1], [8, 0]], IO)), 0);
  return {
    x: ch((s) => s.x), y: ch((s) => s.y),
    s: ch((s) => s.s ?? 0.56), // lib ai-studio-voice: scale ~0.52–0.6
    rot: ch((s) => s.rot ?? 22), // lib ai-studio-voice: upright arrow
    // lib ai-studio-voice: the cursor leaves by fading over ~4 frames; opacity is linear (motion.md: fades are linear)
    o: key(f, stops.map((st) => [st.f, st.o ?? 1] as [number, number])),
    press,
  };
}

/* ================================================================================================================================
 * Card
 * ============================================================================================================================== */

/** Superelliptic rounded rectangle as an SVG path: each corner |x/r|^n + |y/r|^n = 1. lib ai-studio-voice option card: r 101, n 2.41. */
export function squirclePath(x: number, y: number, w: number, h: number, r: number, n = 2.41) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  const pts: string[] = [];
  const corner = (cx: number, cy: number, sx: number, sy: number, from: number) => {
    const N = 24; // invented: 24 segments per corner, invisible at 1080p
    for (let i = 0; i <= N; i++) {
      const t = ((from + i / N) * Math.PI) / 2;
      const c = Math.cos(t), s = Math.sin(t);
      pts.push(`${(cx + sx * r * Math.abs(c) ** (2 / n)).toFixed(2)},${(cy + sy * r * Math.abs(s) ** (2 / n)).toFixed(2)}`);
    }
  };
  // clockwise from the left end of the top edge
  corner(x + r, y + r, -1, -1, 0); // top-left: θ 0 → 90° walks from the left edge up to the top edge
  corner(x + w - r, y + r, 1, -1, 1); // top-right
  corner(x + w - r, y + h - r, 1, 1, 0); // bottom-right
  corner(x + r, y + h - r, -1, 1, 1); // bottom-left
  return `M${pts.join(' L')} Z`;
}

export type CardVariant = 'card' | 'modal' | 'textbox' | 'option' | 'result';

/**
 * Card — the reference's surfaces, one style per nesting level (ui.md).
 *   card    dark card: fill rgb(1) → rgb(31) on hover, border 2 px rgb(30) → rgb(76), radius 22 (lib ai-studio-voice: dark card)
 *   modal   the same surface at radius 50, fill rgb(1) (lib: modal radius 50 px)
 *   textbox no fill, 3.5 px border white at 16%, radius 26 (lib: text box); hover lifts the border to 30% (invented: focus state)
 *   option  fill rgb(30), 6.5 px rgb(41) border, superelliptic corner r 101 n 2.41 (lib: option cards); hover border → rgb(76)
 *           (invented, borrowed from the dark card's hover)
 *   result  white card #fefefe, radius 37.5 (lib: white result cards 37.5 and 47); `fill` takes a gradient for the tinted variant
 * The colours above are the dark theme's; the film's theme (theme.tsx) gives each role its own, with a soft shadow on a light ground.
 * `hover` 0–1 and `press` 0–1 are driven by the caller (hoverAt, pressAt); press compresses to 96.5% about the centre
 * (lib ai-studio-voice: card press 0.964). `children` are positioned inside the card box (its top-left is 0, 0).
 * Usage: `<Card variant="option" x={654} y={296} w={1400} h={470} hover={hoverAt(f, 40)} press={pressAt(f, 52)}>…</Card>`.
 */
export function Card({x, y, w, h, variant = 'card', hover = 0, press = 0, radius, fill, border, borderWidth, style, children}: {
  x: number; y: number; w: number; h: number; variant?: CardVariant; hover?: number; press?: number; radius?: number;
  fill?: string; border?: string; borderWidth?: number; style?: CSSProperties; children?: ReactNode;
}) {
  const hv = clamp(hover);
  const theme = useTheme(), g = (pair: [string, string]) => mix(pair[0], pair[1], hv);
  const alpha = (pair: [string, string]) => { // translucent borders interpolate their alpha
    const m = pair.map((c) => c.match(/[\d.]+/g)!.map(Number));
    return pair[0].startsWith('rgba') ? `rgba(${m[0].slice(0, 3).join(',')},${lerp(m[0][3], m[1][3], hv).toFixed(3)})` : g(pair);
  };
  const scale = 1 - 0.035 * clamp(press); // lib ai-studio-voice: press to 0.964
  const outer: CSSProperties = {...box(x, y, w, h), transformOrigin: '50% 50%', transform: scale !== 1 ? `scale(${scale})` : undefined, ...style};
  if (variant === 'option') {
    const r = radius ?? 101, bw = borderWidth ?? 6.5; // lib ai-studio-voice: option card r 101, border 6.5
    return (
      <div style={outer}>
        <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <path d={squirclePath(0, 0, w, h, r)} fill={border ?? g(theme.optionBorder)}/>
          <path d={squirclePath(bw, bw, w - 2 * bw, h - 2 * bw, r - bw)} fill={fill ?? g(theme.option)}/>
        </svg>
        {children}
      </div>
    );
  }
  const spec: Record<Exclude<CardVariant, 'option'>, CSSProperties> = {
    // lib ai-studio-voice: dark card fill rgb(1) → rgb(31), border rgb(30) → rgb(76), 2 px, radius 22
    card: {background: g(theme.card), border: `${borderWidth ?? 2}px solid ${g(theme.cardBorder)}`, borderRadius: radius ?? 22, boxShadow: theme.shadow},
    // lib ai-studio-voice: modal radius 50, the same surface
    modal: {background: g(theme.modal), border: `${borderWidth ?? 2}px solid ${theme.modalBorder}`, borderRadius: radius ?? 50, boxShadow: theme.shadow},
    // lib ai-studio-voice: text box, no fill, 3.5 px white at 16%, radius 26
    textbox: {background: 'transparent', border: `${borderWidth ?? 3.5}px solid ${alpha(theme.textbox)}`, borderRadius: radius ?? 26},
    // lib ai-studio-voice: white result card radius 37.5
    result: {background: theme.result, borderRadius: radius ?? 37.5, boxShadow: theme.shadow},
  };
  const s = spec[variant];
  const bw = variant === 'result' ? 0 : borderWidth ?? (variant === 'textbox' ? 3.5 : 2);
  return (
    <div style={{...outer, boxSizing: 'border-box', ...s, ...(fill ? {background: fill} : null), ...(border ? {borderColor: border} : null)}}>
      {/* children in the card's own coordinates: a border-box child starts inside the border, so undo it */}
      <div style={{position: 'absolute', left: -bw, top: -bw, width: w, height: h}}>{children}</div>
    </div>
  );
}

/* ================================================================================================================================
 * Pill
 * ============================================================================================================================== */

/** Width of a pill holding `label` at height h (call it only after the fonts are loaded, e.g. in an effect; <Pill> measures itself safely): text advance (real font) + padding 0.33·h each side (lib ai-studio-voice: "Generate voice" pill 461 wide, h 105, text ~390). */
export function pillWidth(label: string, h = 110, size = h * 0.49, glass = false) {
  const sz = glass ? h * 0.459 : size;
  const pad = glass ? 0.37 * h : 0.33 * h; // lib ai-studio-voice: "Use voice" pill pads ~111 at h 302; "Generate voice" ~35 at h 105
  return measure(label, inter(sz, 485)) + 2 * pad;
}

/**
 * Pill — the reference's button. Two styles:
 *   default  3 px border white at 26%, no fill, Inter 500 text (lib ai-studio-voice: pills); hover fills rgba(232,232,229) while the
 *            border fades and the text turns dark (lib: S3 610–624, text 237 → 26). Corner 0.36·h, not a full pill (lib: "Improve my
 *            prompt" radius 40 at height 114.5; "Generate voice" 38 at 105).
 *   glass    frosted (backdrop blur), stroke 3.1% of h with a vertical white gradient, corner 0.374·h (lib ai-studio-voice: "Use voice"
 *            glass pill: radius 113 at height 302, stroke 9.5), text Inter 500 at 0.459·h (lib: 138.6 px at 302).
 * Text size defaults to 0.49·h (lib: 53.5 px text in a 105 px pill, 51.5 in 114.5). Width is measured from the label unless given.
 * `hoverFill` recolours the hover (a gradient for an iridescent control); `icon` sits left of the label (pass width with it).
 * Usage: `<Pill x={1268} y={918} h={105} label="Generate voice" hover={hoverAt(f, 30, Infinity, 1.4)} press={pressAt(f, 44)}/>`.
 */
export function Pill({x, y, h = 110, w, label, size, hover = 0, press = 0, glass = false, hoverFill, textColor, icon, style}: {
  x: number; y: number; h?: number; w?: number; label: string; size?: number; hover?: number; press?: number; glass?: boolean;
  hoverFill?: string; textColor?: [number, number, number]; icon?: ReactNode; style?: CSSProperties;
}) {
  const hv = clamp(hover), theme = useTheme();
  const sz = size ?? (glass ? 0.459 * h : 0.49 * h);
  // measured with useWidths, which holds the frame until the face is loaded: pillWidth() during render measured the fallback
  // face on the first frame of a page (every still), since nothing re-renders when the font arrives
  const tw = useWidths([label], inter(sz, 485));
  if (w === undefined && !tw) return null;
  const width = w ?? tw![0] + 2 * (glass ? 0.37 : 0.33) * h;
  const scale = 1 - 0.035 * clamp(press); // lib ai-studio-voice: control press ~97%
  const r = (glass ? 0.374 : 0.36) * h;
  const base = textColor ?? parse(theme.pillText), over = parse(theme.pillTextHover); // lib ai-studio-voice: pill text 237 at rest
  const tc = base.map((v, i) => Math.round(lerp(v, over[i], hv))); // lib: hovered text 26
  const outer: CSSProperties = {...box(x, y, width, h), transformOrigin: '50% 50%', transform: scale !== 1 ? `scale(${scale})` : undefined, ...style};
  const fillA = hoverFill ?? `rgba(${parse(theme.pillFill).join(',')},${hv.toFixed(3)})`; // lib ai-studio-voice: hover fill rgba(232,232,229)
  const borderA = Number(theme.pillBorder.match(/^rgba\(.*,([\d.]+)\)$/)?.[1] ?? 1);
  const sw = glass ? 0.031 * h : 3; // lib: glass stroke 9.5 at 302; pill border 3 px
  return (
    <div style={outer}>
      {glass ? (
        <>
          {/* frosted body: backdrop blur and a faint white veil (invented: veil 4%, blur 24 px, judged against ref 2330) */}
          <div style={{position: 'absolute', inset: 0, borderRadius: r, backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', background: 'rgba(255,255,255,0.04)'}}/>
          {/* pressed/hovered fill (lib ai-studio-voice: "Use voice" fills light after the click, ref 2347) */}
          <div style={{position: 'absolute', inset: 0, borderRadius: r, background: hoverFill ?? 'rgb(232,240,236)', opacity: hv}}/>
          {/* stroke: a ring mask over a vertical gradient (lib ai-studio-voice: the stroke is lighter at the top, ref 2330–2340) */}
          <div style={{position: 'absolute', inset: 0, borderRadius: r, padding: sw, boxSizing: 'border-box',
            background: 'linear-gradient(rgba(255,255,255,0.42), rgba(255,255,255,0.2))', WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            WebkitMaskComposite: 'xor', maskComposite: 'exclude', opacity: 1 - 0.5 * hv} as CSSProperties}/>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', inset: 0, borderRadius: r, background: hoverFill ? undefined : fillA, backgroundImage: hoverFill, opacity: hoverFill ? hv : 1}}/>
          {/* lib ai-studio-voice: 3 px white at 26%, fading as the fill arrives (S3: 0.32 → 0) */}
          <div style={{position: 'absolute', inset: 0, borderRadius: r, boxSizing: 'border-box', border: `${sw}px solid ${theme.light ? theme.pillBorder : `rgba(${parse(theme.pillBorder).join(',')},${(borderA * (1 - hv)).toFixed(3)})`}`, opacity: theme.light ? 1 - hv : 1}}/>
        </>
      )}
      <div style={{position: 'absolute', left: 0, top: capTop(h / 2, sz), width: '100%', textAlign: 'center', color: `rgb(${tc.join(',')})`, ...inter(sz, 485)}}>
        {/* lib ai-studio-voice: Inter needs about −15 weight under antialiased smoothing to match ink (500 → 485) */}
        {icon}{label}
      </div>
    </div>
  );
}

/* ================================================================================================================================
 * Entries
 * ============================================================================================================================== */

/**
 * Staggered entry of list item i (buttons, rows, chips): each starts `gap` frames after the previous, rises `dist` px with a decay
 * settle, fades in with opacity rising ~1.6× faster than its progress, and loses a 3·(1 − progress) px blur.
 * lib ai-studio-voice: cascade S3 589–611 — gap 5 frames, rise 110–135 px (dy 110 → 52 at +4 → 25 at +8: k ≈ 0.19 per frame),
 * opacity amplitude 0.5 at +9, 0.9 at +15, 1 at +19; o = min(1, 1.6·a), blur = 3·(1 − a).
 * Returns the numbers and a ready style (apply it to a wrapper around the item).
 * Usage: `<div style={cascade(f, 20, i).style}>…</div>`.
 */
export function cascade(f: number, start: number, i: number, {gap = 5, dist = 120, k = 0.19}: {gap?: number; dist?: number; k?: number} = {}) {
  const t = f - (start + i * gap);
  // lib ai-studio-voice: GEN_OP amplitude table (S3 589–608), normalised to its start
  const a = key(t, [[0, 0], [2, 0.03], [4, 0.1], [6, 0.24], [9, 0.5], [12, 0.74], [15, 0.9], [17, 0.97], [19, 1]]);
  const dy = t < 0 ? dist : dist * decay(t, k);
  const opacity = Math.min(1, 1.6 * a), blur = 3 * (1 - a);
  return {dy, opacity, blur, style: {transform: `translateY(${dy.toFixed(2)}px)`, opacity, filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined} as CSSProperties};
}

// lib ai-studio-voice: S4 option cards 732–760 (data/s4.json tops), entering card top 1055 → 296.5, as progress 0 → 1 per frame.
const STACK_IN: [number, number][] = [[0, 0], [1, 0.032], [2, 0.069], [3, 0.119], [4, 0.183], [5, 0.266], [6, 0.369], [7, 0.478], [8, 0.574], [9, 0.652],
  [10, 0.715], [11, 0.764], [12, 0.805], [13, 0.836], [14, 0.865], [15, 0.888], [16, 0.908], [17, 0.925], [18, 0.939], [19, 0.951], [20, 0.962], [21, 0.971],
  [22, 0.979], [23, 0.984], [24, 0.989], [25, 0.993], [26, 0.997], [28, 1]];
// lib ai-studio-voice: the card it replaces, 297 → −224: drifts up from ~8 frames before the new one appears, then leads it by ~1 frame.
const STACK_OUT: [number, number][] = [[-9, 0], [-8, 0.013], [-6, 0.027], [-4, 0.05], [-2, 0.083], [0, 0.106], [1, 0.132], [2, 0.167], [3, 0.213], [4, 0.269],
  [5, 0.345], [6, 0.438], [7, 0.535], [8, 0.622], [9, 0.691], [10, 0.745], [11, 0.789], [12, 0.825], [13, 0.855], [14, 0.879], [15, 0.901], [16, 0.918],
  [17, 0.933], [18, 0.945], [19, 0.956], [20, 0.965], [21, 0.973], [22, 0.981], [24, 0.99], [26, 0.996], [28, 1]];

/**
 * Stack and slide: cards enter one by one from below the frame while the one before rises out (and darkens through the screen
 * mask STACK_MASK, applied by the caller to the layer of cards). `starts[i]` is the frame card i begins to rise.
 * Returns card i's top y. Defaults lib ai-studio-voice S4: rest top 296.5, enters from 1055, leaves to −224 (1080p screen), ~28 frames.
 * Usage: `const y = stackSlide(f, [10, 50, 90], i); <Card variant="option" y={y} …/>` inside `<div style={STACK_MASK}>`.
 */
export function stackSlide(f: number, starts: number[], i: number, {rest = 296.5, enter = 1055, exit = -224}: {rest?: number; enter?: number; exit?: number} = {}) {
  const s = starts[i];
  const inP = key(f - s, STACK_IN);
  let y = lerp(enter, rest, inP);
  const next = starts[i + 1];
  if (next !== undefined) y = lerp(y, exit, key(f - next, STACK_OUT));
  return f < s ? enter : y;
}

// lib ai-studio-voice: S4 screen luminance mask M(y) over the card layer (0.03 at the edges, 1 in 510–600), clone s4.tsx MY.
const MY: [number, number][] = [[0, .03], [30, .05], [60, .16], [90, .23], [120, .30], [150, .37], [180, .44], [210, .51], [240, .57], [270, .64], [300, .70],
  [330, .74], [360, .80], [390, .87], [420, .90], [450, .94], [480, .97], [510, 1], [600, 1], [630, .97], [660, .93], [690, .90], [720, .85], [750, .80], [780, .73],
  [810, .70], [840, .63], [870, .53], [900, .47], [930, .42], [960, .31], [990, .27], [1020, .18], [1050, .08], [1080, .03]];
/** The screen-space dimming of the stack (a full-frame layer): cards fade toward the top and bottom edges. Spread on the layer's style. */
export const STACK_MASK: CSSProperties = (() => {
  const g = `linear-gradient(180deg, ${MY.map(([y, a]) => `rgba(0,0,0,${a}) ${(y / 10.8).toFixed(3)}%`).join(', ')})`;
  return {WebkitMaskImage: g, maskImage: g} as CSSProperties;
})();

/**
 * Decay settle of UI arriving: the offset (px) at frame f of content that starts `dist` px off its rest at `start`.
 * Default k 0.25: lib ai-studio-voice: result-card content S6 — title +21 px → 0 in 11 frames (k ≈ 0.31), time +25.5 (k ≈ 0.27),
 * icons +42 → 0 in ~26 frames (k ≈ 0.17: pass k 0.17 for long slides). Before `start` it holds `dist`; hide the content until then.
 * Usage: `transform: translateY(${settle(f, 86, 21)}px)`.
 */
export const settle = (f: number, start: number, dist = 21, k = 0.25) => (f < start ? dist : dist * decay(f - start, k));

/** Re-exported so a scene can time its own arrival on the reference's curve (motion.md: Out). */
export {OUT};
