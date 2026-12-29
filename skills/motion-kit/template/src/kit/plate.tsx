// Origin: library/dot-assistant (ref4 clone; S2 hedge footage 0.995 on the card box, S6 sofa). Method: references/plates.md.
// Plate: live footage (or any pre-rendered clip) played frame-locked inside a composition. A plate is the reference's own pixels
// (or, in an original film, supplied footage): it is never painted or faked. Overlays (cards, type) go in `children`, above it.
// Frame lock: composition frame f shows clip frame `from + f` (clip fps must equal the composition fps; no resampling).
// Transform and grade are plain numbers computed by the caller from the frame, so the component stays a pure function of f.
import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useVideoConfig} from 'remotion';

export type PlateTransform = {scale?: number; x?: number; y?: number; rotate?: number; originX?: number; originY?: number};
/** Grade as CSS filter amounts (1 = unchanged). `tint` is an rgba colour laid over the clip (multiply-free, plain alpha). */
export type PlateGrade = {brightness?: number; contrast?: number; saturate?: number; hue?: number; blur?: number; tint?: string};

export const plateFilter = (g?: PlateGrade) => {
  if (!g) return undefined;
  const p: string[] = [];
  if (g.brightness !== undefined && g.brightness !== 1) p.push(`brightness(${g.brightness})`);
  if (g.contrast !== undefined && g.contrast !== 1) p.push(`contrast(${g.contrast})`);
  if (g.saturate !== undefined && g.saturate !== 1) p.push(`saturate(${g.saturate})`);
  if (g.hue) p.push(`hue-rotate(${g.hue}deg)`);
  if (g.blur) p.push(`blur(${g.blur}px)`);
  return p.length ? p.join(' ') : undefined;
};

/**
 * <Plate src="plates/s2.mp4" frame={f} .../> — full-frame footage at composition frame f.
 *  - `src`: path under public/. `from`: first clip frame shown at composition frame 0 (default 0).
 *  - `transform`: scale/translate/rotate of the footage about (originX, originY) (px, default frame centre) for push-ins and reframes.
 *  - `grade`: brightness/contrast/saturate/hue/blur and an optional `tint` overlay, to sit footage in the UI's colour world.
 *  - `fit`: 'cover' (default) or 'contain'. `children`: overlays drawn above the footage, not graded or transformed.
 */
export function Plate({src, from = 0, transform, grade, fit = 'cover', style, children}: {
  src: string; from?: number; transform?: PlateTransform; grade?: PlateGrade; fit?: 'cover' | 'contain'; style?: CSSProperties; children?: ReactNode;
}) {
  const t = transform ?? {}, {width: W, height: H} = useVideoConfig();
  const css = `translate(${t.x ?? 0}px, ${t.y ?? 0}px) rotate(${t.rotate ?? 0}deg) scale(${t.scale ?? 1})`;
  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      <AbsoluteFill style={{transform: css, transformOrigin: `${t.originX ?? W / 2}px ${t.originY ?? H / 2}px`, filter: plateFilter(grade)}}>
        <OffthreadVideo src={staticFile(src)} startFrom={from} muted playbackRate={1} style={{width: '100%', height: '100%', objectFit: fit}}/>
      </AbsoluteFill>
      {grade?.tint ? <AbsoluteFill style={{background: grade.tint}}/> : null}
      {children}
    </AbsoluteFill>
  );
}
