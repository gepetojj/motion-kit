// A film's palette, as plain values (no React), so tests read it too. theme.tsx hands it to the kit.
// DARK holds the values measured on ai-studio-voice; `makeTheme` derives the same roles from a brand's ground, ink and accent.
type Rgb = [number, number, number];
export function parse(c: string): Rgb {
  if (c[0] === '#') {
    const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
  }
  const m = c.match(/[\d.]+/g);
  if (!m || m.length < 3) throw new Error(`palette: cannot read colour ${c}`);
  return m.slice(0, 3).map(Number) as Rgb;
}
const css = (c: number[]) => `rgb(${c.map((v) => Math.round(v)).join(',')})`;
/** Mix of two colours in sRGB, t = 0 → a, 1 → b. */
export const mix = (a: string, b: string, t: number) => { const x = parse(a), y = parse(b); return css(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (c: string) => { const [r, g, b] = parse(c).map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** WCAG contrast ratio of two opaque colours. */
export const ratio = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** Pairs are [at rest, active]: dim → lit, rest → hover. */
export type Theme = {
  light: boolean; ground: string; ink: string; inkSoft: string; accent: string;
  caret: string; ghost: string; karaoke: [string, string];
  echo: [top: string, bottom: string][];
  card: [string, string]; cardBorder: [string, string]; modal: [string, string]; modalBorder: string;
  option: [string, string]; optionBorder: [string, string]; textbox: [string, string];
  result: string; shadow: string | undefined;
  pillText: string; pillTextHover: string; pillFill: string; pillBorder: string;
  cursorCore: string; cursorEdge: string;
};

export const DARK: Theme = {
  light: false, ground: 'rgb(1,1,1)', ink: '#fff', inkSoft: 'rgb(126,126,126)', accent: '#3dd34c', // lib ai-studio-voice: every value in this block
  caret: '#f0ecf0', ghost: 'rgba(255,255,255,0.045)', karaoke: ['rgb(46,46,46)', 'rgb(232,232,232)'],
  echo: [['#262626', '#0b0b0b'], ['#101010', '#0c0c0c']],
  card: ['rgb(1,1,1)', 'rgb(31,31,31)'], cardBorder: ['rgb(30,30,30)', 'rgb(76,76,76)'], modal: ['rgb(1,1,1)', 'rgb(12,12,12)'], modalBorder: 'rgb(30,30,30)',
  option: ['rgb(30,30,30)', 'rgb(34,34,34)'], optionBorder: ['rgb(41,41,41)', 'rgb(76,76,76)'], textbox: ['rgba(255,255,255,0.16)', 'rgba(255,255,255,0.3)'],
  result: '#fefefe', shadow: undefined,
  pillText: 'rgb(237,237,236)', pillTextHover: 'rgb(26,26,25)', pillFill: 'rgb(232,232,229)', pillBorder: 'rgba(255,255,255,0.26)',
  cursorCore: '#fefefe', cursorEdge: '#3e81f8',
};

/**
 * The kit's roles from three brand colours. On a dark ground each role keeps the measured film's distance between ground and ink; on a
 * light one, surfaces are white with a soft shadow and the cursor is ink with a white edge (lib dot-assistant: black cursor, white rim).
 * Any role can be replaced: makeTheme({...}, {result: '#fff7e6'}). Throws when the ink does not read on the ground.
 */
export function makeTheme({ground, ink, accent}: {ground: string; ink: string; accent: string}, roles: Partial<Theme> = {}): Theme {
  if (ratio(ground, ink) < 7) throw new Error(`makeTheme: contrast of ink ${ink} on ground ${ground} is ${ratio(ground, ink).toFixed(1)}:1; it needs 7:1`);
  const light = lum(ground) > lum(ink), g = (t: number) => mix(ground, ink, t);
  // invented: the light column. The dark one is the measured grey over 255.
  const common = light ? {
    inkSoft: g(0.68), ghost: g(0.3), karaoke: [g(0.26), ink] as [string, string], caret: accent,
    echo: [[g(0.16), g(0.04)], [g(0.07), g(0.03)]] as [string, string][],
    card: ['#ffffff', g(0.04)], cardBorder: [g(0.12), g(0.3)], modal: ['#ffffff', '#ffffff'], modalBorder: g(0.1),
    option: ['#ffffff', g(0.03)], optionBorder: [g(0.1), g(0.3)], textbox: [g(0.22), g(0.45)],
    shadow: '0 18px 50px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.06)', pillText: ink, pillBorder: g(0.32), cursorCore: ink, cursorEdge: '#ffffff',
  } : {
    inkSoft: g(0.6), ghost: g(0.12), karaoke: [g(0.2), g(0.94)] as [string, string], caret: ink,
    echo: [[g(0.15), g(0.04)], [g(0.06), g(0.045)]] as [string, string][],
    card: [g(0.03), g(0.12)], cardBorder: [g(0.12), g(0.3)], modal: [g(0.03), g(0.05)], modalBorder: g(0.12),
    option: [g(0.115), g(0.13)], optionBorder: [g(0.16), g(0.3)], textbox: [g(0.18), g(0.32)],
    shadow: undefined, pillText: g(0.93), pillBorder: g(0.26), cursorCore: '#fefefe', cursorEdge: accent,
  };
  return {light, ground, ink, accent, result: '#ffffff', pillFill: light ? ink : g(0.92), pillTextHover: ground, ...common, ...roles} as Theme;
}
