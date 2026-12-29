// Fonts load before any frame renders (a frame rendered with a fallback face is a wrong frame), from files in public/.
// Inter ships with the template (OFL, variable: opsz 14–32, wght 100–900). Brand fonts go in public/fonts/ with a confirmed
// licence; reference fonts (Google Sans) never ship.
import {useEffect, useLayoutEffect, useState} from 'react';
import type {CSSProperties} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

export type Face = {family: string; file: string; weight?: string; style?: string};

/** Inter, the template's default face. */
export const INTER_FACE: Face = {family: 'Inter Film', file: 'fonts/inter.woff2', weight: '100 900'};
export const INTER = '"Inter Film", Arial, sans-serif';

const loading = new Map<string, Promise<void>>();

/** Call once in the film's root component. Holds the render until every face is in document.fonts, then draws again and returns true: a film that uses `measure` starts with
 * `if (!useFonts([FACE])) return null;`, or it measures the fallback face. */
export function useFonts(faces: Face[] = [INTER_FACE]) {
  const [handle] = useState(() => delayRender(`fonts: ${faces.map(f => f.family).join(', ')}`)), [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all(faces.map(face => {
      const k = `${face.family}|${face.file}`;
      let p = loading.get(k);
      if (!p) {
        const ff = new FontFace(face.family, `url(${staticFile(face.file)})`, {weight: face.weight ?? '400', style: face.style ?? 'normal'});
        p = ff.load().then(loaded => { document.fonts.add(loaded); });
        loading.set(k, p);
      }
      return p;
    })).then(() => document.fonts.ready).then(() => setReady(true));
  }, [handle]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {if (ready) continueRender(handle);}, [ready, handle]);
  return ready;
}

/**
 * Baseline below the box top for `lineHeight: 1`, in em: ascender / (ascender + |descender|) from the font's hhea table.
 * Position type by its baseline, never by its box. Inter 0.86377 (1984 / 2478); Google Sans 0.840 (study only).
 * For another font: `python -c "from fontTools.ttLib import TTFont as T; h=T('f.woff2')['hhea']; print(h.ascent/(h.ascent-h.descent))"`.
 */
export const BASELINE: Record<string, number> = {[INTER]: 0.86377};
export const baselineOffset = (font: string = INTER) => BASELINE[font] ?? 0.86;

/**
 * Inter text style at any size. `opsz` 14 matches UI text in the reference at every size; use 32 for display titles.
 * Light text on dark needs antialiased smoothing (subpixel renders 20–25% heavier); compare ink with the reference and
 * correct the weight (Inter needed about −15) rather than assuming.
 */
export const inter = (size: number, wght = 400, track = 0, opsz = 14): CSSProperties => ({
  fontFamily: INTER, fontSize: size, fontWeight: wght, letterSpacing: `${track}em`, fontOpticalSizing: 'none',
  fontVariationSettings: `"opsz" ${opsz}, "wght" ${wght}`, lineHeight: 1, whiteSpace: 'nowrap',
  WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale',
});

/**
 * Advance width of `text` in px with the real, loaded font, measured flat in a hidden span (canvas ignores
 * font-variation-settings, so opsz would differ). Call after useFonts has resolved, outside any camera transform.
 * Never estimate width by character count.
 */
export function measure(text: string, style: CSSProperties) {
  const span = document.createElement('span');
  Object.assign(span.style, {position: 'absolute', left: '-99999px', top: '0', visibility: 'hidden', whiteSpace: 'pre'});
  for (const [k, v] of Object.entries(style)) (span.style as unknown as Record<string, string>)[k] = typeof v === 'number' && k === 'fontSize' ? `${v}px` : String(v);
  span.textContent = text;
  document.body.appendChild(span);
  const w = span.getBoundingClientRect().width;
  span.remove();
  return w;
}
