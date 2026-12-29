// Player for a colour field fitted to a reference by scripts/study/meshfit.py: a cubic B-spline surface per frame, drawn on a
// low-resolution canvas and scaled up (smooth by construction). Used when matching a reference's light exactly (improve, clone).
// For an original film use Field/Glow from light.tsx with values read off the reference instead.
import {useLayoutEffect, useRef} from 'react';
import type {CSSProperties} from 'react';
import {useVideoConfig} from 'remotion';
import {clamp, lerp} from './core';

/** meshfit.py output: per frame, (nx+3)*(ny+3)*3 int16 control values (x8) in base64, starting at film frame f0. */
export type MeshData = {nx: number; ny: number; f0: number; frames: string[]};

function decode(s: string) {
  const bin = atob(s);
  const a = new Int16Array(bin.length / 2);
  for (let i = 0; i < a.length; i++) a[i] = (bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8)) << 16 >> 16;
  return a;
}
const bs = (t: number) => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6];
const cache = new Map<string, Int16Array>();

/**
 * Draws the fitted field at frame f (interpolated between fitted frames, held at the ends).
 * `dither`: per-pixel fixed noise amplitude in 1/255 (1 = ±0.5/255). lib ai-studio-voice: smooth near-black fields want 0 (dither cost
 * 0.016 SSIM there); very gentle near-black gradients want ~0.5–1, or 1/255 contour lines show.
 * Usage: <Mesh data={meshJson as MeshData} f={frame} dither={0}/>
 */
export function Mesh({data, f, w = 480, h = 270, style, dither = 0}: {data: MeshData; f: number; w?: number; h?: number; style?: CSSProperties; dither?: number}) {
  const ref = useRef<HTMLCanvasElement>(null), {width: W, height: H} = useVideoConfig();
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const x = clamp(f - data.f0, 0, data.frames.length - 1);
    const i0 = Math.floor(x), kk = x - i0;
    const get = (i: number) => { const s = data.frames[i]; let a = cache.get(s); if (!a) { a = decode(s); cache.set(s, a); } return a; };
    const A = get(i0), B = get(Math.min(i0 + 1, data.frames.length - 1));
    const cw = data.nx + 3;
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const wx = Array.from({length: w}, (_, px) => { const t = ((px + 0.5) / w) * data.nx; const i = Math.min(data.nx - 1, Math.floor(t)); return [i, bs(t - i)] as const; });
    for (let py = 0; py < h; py++) {
      const tv = ((py + 0.5) / h) * data.ny; const j = Math.min(data.ny - 1, Math.floor(tv)); const by = bs(tv - j);
      for (let px = 0; px < w; px++) {
        const [i, bx] = wx[px];
        let r = 0, g = 0, b = 0;
        for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) {
          const wgt = by[q] * bx[p]; const o = ((j + q) * cw + (i + p)) * 3;
          r += wgt * lerp(A[o], B[o], kk); g += wgt * lerp(A[o + 1], B[o + 1], kk); b += wgt * lerp(A[o + 2], B[o + 2], kk);
        }
        const o = (py * w + px) * 4;
        const n = dither * (((Math.sin(px * 12.9898 + py * 78.233) * 43758.5453) % 1) - 0.5);
        d[o] = r / 8 + n; d[o + 1] = g / 8 + n; d[o + 2] = b / 8 + n; d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [data, f, w, h, dither]);
  return <canvas ref={ref} width={w} height={h} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...style}}/>;
}
