// Layout by format: the frame's size, its safe column and the type sizes for each role, so one scene file serves 16:9, 1:1 and 9:16.
import {useVideoConfig} from 'remotion';
import {safeFor} from './safe';
import type {Insets} from './safe';

export type Kind = 'wide' | 'square' | 'tall';
// Sizes at a 1080 px short side. wide: lib ai-studio-voice (CTA 156, headline 100, caption 60, UI label 44).
// square, tall: invented: a phone shows the frame ~3x smaller than a desktop player, so body and label grow against the frame's width.
const SIZES = {wide: {display: 156, title: 100, body: 60, label: 44}, square: {display: 132, title: 92, body: 52, label: 40}, tall: {display: 150, title: 104, body: 60, label: 46}};

/**
 * `const {w, h, kind, safe, cx, cy, col, size} = useFormat()`: `safe` the insets to keep text inside, (`cx`, `cy`) the centre of what is left
 * (in 9:16 it sits above the frame's centre: the feed's captions cover the bottom), `col` the widest centred line, `size` type sizes by role.
 */
export function useFormat() {
  const {width: w, height: h} = useVideoConfig();
  return formatOf(w, h);
}
export function formatOf(w: number, h: number) {
  const kind: Kind = w / h > 1.2 ? 'wide' : h / w >= 1.2 ? 'tall' : 'square', k = Math.min(w, h) / 1080;
  const m = 0.06 * Math.min(w, h); // invented: 6% margins where no platform interface covers the frame
  const safe: Insets = safeFor(w, h) ?? {top: m, right: m, bottom: m, left: m};
  const s = SIZES[kind];
  return {w, h, kind, safe, cx: w / 2, cy: (safe.top + h - safe.bottom) / 2, col: w - 2 * Math.max(safe.left, safe.right),
    size: {display: s.display * k, title: s.title * k, body: s.body * k, label: s.label * k}};
}
