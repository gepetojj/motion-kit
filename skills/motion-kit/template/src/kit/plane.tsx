// A flat screen filmed as an object: a tilted plane under a macro lens, with depth of field that is right for a plane.
// Origin: lib clerk-agent-metrics, linear-loops, clerk-userbutton (all three film ordinary UI this way). Written for the kit, no
// reference asset inside. Read camera.md § Tilted plane before choosing a pose.
import React from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {useVideoConfig} from 'remotion';
import {lerp} from './core';

/**
 * Pose of the plane in front of the lens. `x`,`y`: the plane point the camera looks at (plane px), shown at screen (`sx`,`sy`; default the frame centre).
 * `scale`: screen px per plane px at that point. `tilt`: degrees away from frontal (0 = flat on, 65 = macro of a dashboard). `spin`: turn of
 * the content inside its own plane. `roll`: turn of the camera; the near edge is at the bottom with roll 0. `focal`: px.
 * Measured: tilt 64–69, focal 1650–3400 (lib clerk-agent-metrics 200, 800, 1000); ring planes 56–62 (lib linear-loops 560–1430).
 */
export type Pose = {x: number; y: number; scale: number; tilt?: number; spin?: number; roll?: number; focal?: number; sx?: number; sy?: number};

/** Pose between two poses. Interpolates 1/scale, which is camera distance, so a pull-back reads as a dolly, not a zoom. */
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const m = (k: keyof Pose, d: number) => lerp(a[k] ?? d, b[k] ?? d, t);
  return {x: m('x', 0), y: m('y', 0), scale: 1 / lerp(1 / a.scale, 1 / b.scale, t), tilt: m('tilt', 0), spin: m('spin', 0), roll: m('roll', 0),
    focal: m('focal', 2400), ...(a.sx != null && b.sx != null ? {sx: m('sx', 0)} : {}), ...(a.sy != null && b.sy != null ? {sy: m('sy', 0)} : {})};
};

/** CSS transform of the plane, `z` plane px above its surface (towards the camera when frontal). `res` = layout zoom already applied. */
export const poseCss = (p: Pose, z = 0, res = 1): CSSProperties => ({
  position: 'absolute', left: p.sx ?? '50%', top: p.sy ?? '50%', transformOrigin: '0 0',
  transform: `perspective(${p.focal ?? 2400}px) rotateZ(${p.roll ?? 0}deg) rotateX(${p.tilt ?? 0}deg) rotateZ(${p.spin ?? 0}deg) `
    + `scale(${p.scale / res}) translate3d(${-p.x * res}px, ${-p.y * res}px, ${z * p.scale}px)`,
});

const rad = (d = 0) => (d * Math.PI) / 180;
/** Screen position [x, y] of plane point (x, y) in a frame of `size` px. Use it to focus on, or point at, something on the plane. */
export function projectPose(p: Pose, x: number, y: number, [W, H]: readonly [number, number]): [number, number] {
  const f = p.focal ?? 2400, dx = (x - p.x) * p.scale, dy = (y - p.y) * p.scale;
  const cs = Math.cos(rad(p.spin)), ss = Math.sin(rad(p.spin)), ct = Math.cos(rad(p.tilt)), st = Math.sin(rad(p.tilt));
  const cr = Math.cos(rad(p.roll)), sr = Math.sin(rad(p.roll));
  const a = dx * cs - dy * ss, b = dx * ss + dy * cs, k = f / (f - b * st);
  return [(p.sx ?? W / 2) + (a * cr - b * ct * sr) * k, (p.sy ?? H / 2) + (a * sr + b * ct * cr) * k];
}

/**
 * Plane: children laid out flat in plane px, filmed by `pose`, with depth of field. On a plane 1/depth is linear in SCREEN position, so the
 * lens blur is exactly linear in the distance to a straight focus line on screen: σ = aperture · tan(tilt)/focal · distance. That is what
 * the bands below draw (geometry, not taste). `focus`: the plane point that is sharp; animate it to rack focus. `aperture`: px of σ per unit of 1/depth;
 * 0 = everything sharp, 25–40 = the macro look. `max` caps σ. `res`: layout zoom, so type stays sharp when `scale` is large
 * (default: the scale, up to 5; 10 looks the same through the lens and costs twice as much). Slow on a CPU: the list in
 * library/resynth took 4–5 s per 1080p frame at 3 bands, about 3 s at 2, under 1 s at aperture 0. Draft with aperture 0, keep children light.
 * Children must be transparent where the ground shows; put the ground behind the Plane.
 *
 *   <Plane pose={{x: 640, y: 790, scale: 10.8, tilt: 65, spin: -52, focal: 3400}} focus={[620, 790]} aperture={30}><Rows/></Plane>
 */
export function Plane({pose, focus, aperture = 0, max = 22, bands = 3, res, children}: {
  pose: Pose; focus?: [number, number]; aperture?: number; max?: number; bands?: number; res?: number; children: ReactNode;
}) {
  const {width: W, height: H} = useVideoConfig();
  const r = res ?? Math.min(5, Math.max(1, pose.scale));
  const body = <div style={poseCss(pose, 0, r)}><div style={{zoom: r} as CSSProperties}>{children}</div></div>;
  const slope = aperture * Math.tan(rad(pose.tilt)) / (pose.focal ?? 2400); // σ per screen px
  const full: CSSProperties = {position: 'absolute', left: 0, top: 0, width: W, height: H};
  if (slope < 1e-4) return <div style={{...full, overflow: 'hidden'}}>{body}</div>;
  // Screen axis of depth: straight down turned by the roll. d = signed distance of the focus line from the frame centre along it.
  const roll = rad(pose.roll), ux = -Math.sin(roll), uy = Math.cos(roll);
  const [fx, fy] = projectPose(pose, ...(focus ?? [pose.x, pose.y] as [number, number]), [W, H]);
  const d = (fx - W / 2) * ux + (fy - H / 2) * uy;
  const half = (Math.abs(ux) * W + Math.abs(uy) * H) / 2; // half length of a CSS gradient line at this angle
  // Offsets grow quadratically: closest together near the focus, where a difference in σ shows most.
  const reach = Math.max(half - d, half + d);
  const offs = Array.from({length: bands * 2 + 1}, (_, i) => { const k = (i - bands) / bands; return Math.sign(k) * k * k * reach; });
  const pc = (o: number) => `${(((d + o + half) / (2 * half)) * 100).toFixed(3)}%`;
  return (
    <div style={{...full, isolation: 'isolate', overflow: 'hidden'}}>
      {offs.map((o, i) => {
        const stops = [i > 0 ? `transparent ${pc(offs[i - 1])}` : null, `#000 ${pc(o)}`, i < offs.length - 1 ? `transparent ${pc(offs[i + 1])}` : null].filter(Boolean);
        const mask = `linear-gradient(${180 + (pose.roll ?? 0)}deg, ${stops.join(', ')})`;
        const s = Math.min(max, slope * Math.abs(o));
        return (
          <div key={i} style={{...full, mixBlendMode: 'plus-lighter', WebkitMaskImage: mask, maskImage: mask}}>
            <div style={{...full, filter: s > 0.3 ? `blur(${s.toFixed(2)}px)` : undefined}}>{body}</div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Lifted: type or an icon that floats above the plane. A blurred dim copy sits where its light lands on the surface, and a tight halo hugs it.
 * lib clerk-agent-metrics 1000: ghost below each label, white halo. `dy`, `blur` in plane px. Only for light content on a dark plane.
 */
export function Lifted({children, dy = 3, blur = 2, ghost = 0.3, halo = 0.5, style}: {
  children: ReactNode; dy?: number; blur?: number; ghost?: number; halo?: number; style?: CSSProperties;
}) {
  return (
    <div style={{position: 'relative', ...style}}>
      <div aria-hidden style={{position: 'absolute', left: 0, top: dy, opacity: ghost, filter: `blur(${blur}px)`}}>{children}</div>
      <div aria-hidden style={{position: 'absolute', left: 0, top: 0, opacity: halo, filter: `blur(${blur * 0.45}px)`}}>{children}</div>
      <div style={{position: 'relative'}}>{children}</div>
    </div>
  );
}

/**
 * Extruded: a flat shape with thickness, as `layers` copies between the surface `z` and `z + depth` (plane px). `side(k)` paints the
 * layer at height k (0 = back … 1 = front); the last one is the face. Good up to tilt ~60; past that, or for real reflections, render
 * a plate (plates.md). lib clerk-userbutton 598–779.
 */
export function Extruded({pose, z = 0, depth, layers = 10, res, side}: {
  pose: Pose; z?: number; depth: number; layers?: number; res?: number; side: (k: number, face: boolean) => ReactNode;
}) {
  const r = res ?? Math.max(1, pose.scale);
  return <>{Array.from({length: layers}, (_, i) => {
    const k = i / (layers - 1);
    return <div key={i} style={poseCss(pose, z + depth * k, r)}><div style={{zoom: r} as CSSProperties}>{side(k, i === layers - 1)}</div></div>;
  })}</>;
}
