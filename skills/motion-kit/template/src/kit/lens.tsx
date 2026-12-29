// Lens: a real 3D scene photographed through a real lens. Each film frame is the average of N renders, and every render moves four things a
// little: the point on the lens (depth of field), the time inside the shutter (motion blur), the point on the lamp (soft shadows), and the
// sub-pixel (edges). Pure function of the frame, so it renders in any order. Then one pass of glow, vignette and grain, as film has.
import {useLayoutEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {readScene} from './scenetext';
import type {Seen} from './scenetext';

export type Shot = {
  pos: [number, number, number]; look: [number, number, number]; fov: number;
  focus?: number; // distance in focus, in world units; default: the distance to `look`
  aperture?: number; // lens radius in world units; 0 = everything sharp
  roll?: number; // degrees
};
export type Stage = {
  scene: THREE.Scene;
  /** Put the scene at time t (frames, may be fractional). `lamp` is a point in the unit disc: offset the key light by it for soft shadows. */
  at: (t: number, lamp: [number, number]) => Shot;
};

/** Where a 3D scene leaves its words for kit/probe.tsx. */
export type Told = typeof window & {__lens?: {f: number; t: Seen[]}};

const FULL = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const golden = Math.PI * (3 - Math.sqrt(5));
const disc = (i: number, n: number, turn = 0): [number, number] => {const r = Math.sqrt((i + 0.5) / n), a = i * golden + turn; return [r * Math.cos(a), r * Math.sin(a)];};
const halton = (i: number, b: number) => {let f = 1, r = 0; for (let k = i + 1; k > 0; k = Math.floor(k / b)) {f /= b; r += f * (k % b);} return r;};

const quad = (frag: string, uniforms: Record<string, THREE.IUniform>, blending: THREE.Blending = THREE.NoBlending) => {
  const m = new THREE.ShaderMaterial({vertexShader: FULL, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, blending, transparent: blending !== THREE.NoBlending});
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  return {s, u: uniforms};
};

// `res` below 1 renders each sample smaller and places it at its own sub-pixel offset: many small samples cost less than a few full ones.
// `farm`, `peek` and `gate` pass samples, res and wordless as input props; they win over the film's own.
export const Lens = ({build, samples: ownSamples = 16, res: ownRes = 1, shutter = 0.5, glow = 0.5, grain = 0.025, vignette = 0.35, exposure = 1}:
  {build: (renderer: THREE.WebGLRenderer) => Stage | Promise<Stage>; samples?: number; res?: number; shutter?: number; glow?: number; grain?: number; vignette?: number; exposure?: number}) => {
  const {samples = ownSamples, res = ownRes, wordless = false, probe = false} = getInputProps() as {samples?: number; res?: number; wordless?: boolean; probe?: boolean};
  const f = useCurrentFrame(), {width: w, height: h} = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null), kit = useRef<((f: number) => void) | null>(null);
  const [ready, setReady] = useState(false), [handle] = useState(() => delayRender('building the 3D stage', {timeoutInMilliseconds: 120000}));
  if (probe) (window as Told).__lens ??= {f: -1, t: []}; // the probe waits for the words of this frame
  useLayoutEffect(() => {
    let gone = false;
    (async () => {
      if (!canvas.current) return;
      const r = new THREE.WebGLRenderer({canvas: canvas.current, preserveDrawingBuffer: true, antialias: false});
      r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.autoClear = true;
      const stage = await build(r);
      if (gone) return;
      const rt = (k = 1, depth = false) => new THREE.WebGLRenderTarget(Math.round(w / k), Math.round(h / k), {type: THREE.HalfFloatType, depthBuffer: depth, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter});
      const one = rt(1 / res, true), sum = rt(), b1 = rt(4), b2 = rt(4), c1 = rt(16), c2 = rt(16);
      const cam = new THREE.PerspectiveCamera(40, w / h, 0.1, 2000), flat = new THREE.Camera();
      const add = quad('varying vec2 v; uniform sampler2D t; uniform float k; uniform vec2 j; void main() { vec3 c = texture2D(t, v + j).rgb; float s = c.r + c.g + c.b; gl_FragColor = vec4((s >= 0.0 && s < 200.0 ? min(c, 12.0) : vec3(0.0)) * k, 1.0); }', {t: {value: one.texture}, k: {value: 1}, j: {value: new THREE.Vector2()}}, THREE.CustomBlending);
      const am = (add.s.children[0] as THREE.Mesh).material as THREE.ShaderMaterial; am.blendSrc = THREE.OneFactor; am.blendDst = THREE.OneFactor; am.blendEquation = THREE.AddEquation;
      const blur = quad(`varying vec2 v; uniform sampler2D t; uniform vec2 d; uniform float cut;
        void main() { vec3 c = vec3(0.0); float n = 0.0; for (int i = -12; i <= 12; i++) { float x = float(i), g = exp(-x * x / 50.0); vec3 s = texture2D(t, v + d * x).rgb;
          c += max(s - cut, 0.0) * g; n += g; } gl_FragColor = vec4(c / n, 1.0); }`, {t: {value: null}, d: {value: new THREE.Vector2()}, cut: {value: 0}});
      const out = quad(`varying vec2 v; uniform sampler2D t, a, b; uniform float glow, grain, vig, ex, seed; uniform vec2 px;
        float rnd(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
        void main() { vec3 c = texture2D(t, v).rgb + glow * (0.35 * texture2D(a, v).rgb + 0.3 * texture2D(b, v).rgb);
          vec2 q = (v - 0.5) * vec2(px.x / px.y, 1.0); c *= ex * mix(1.0, smoothstep(1.15, 0.15, length(q)), vig);
          c = pow(film(c), vec3(1.0 / 2.2)); float g = rnd(floor(v * px) + seed) + rnd(floor(v * px) + seed + 71.7) - 1.0;
          gl_FragColor = vec4(c + g * grain * (0.35 + c), 1.0); }`,
        {t: {value: sum.texture}, a: {value: b2.texture}, b: {value: c2.texture}, glow: {value: glow}, grain: {value: grain}, vig: {value: vignette}, ex: {value: exposure}, seed: {value: 0}, px: {value: new THREE.Vector2(w, h)}});
      const pass = (q: {s: THREE.Scene}, target: THREE.WebGLRenderTarget | null) => {r.setRenderTarget(target); r.render(q.s, flat);};
      kit.current = frame => {
        r.setRenderTarget(sum); r.setClearColor(0, 1); r.clear();
        for (let i = 0; i < samples; i++) {
          // the shutter opens on the frame and closes before the next one: centred on it, a cut would expose both shots
          const shot = stage.at(frame + shutter * halton(i, 5), disc(i, samples, 1.7));
          if (wordless) stage.scene.traverse((o) => {if (o.userData.words) o.visible = false; o.userData.wordless?.();}); // the gate's question: does the picture stand without its words?
          cam.fov = shot.fov; cam.position.set(...shot.pos); cam.up.set(0, 1, 0); cam.lookAt(...shot.look); if (shot.roll) cam.rotateZ((shot.roll * Math.PI) / 180);
          const focus = shot.focus ?? cam.position.distanceTo(new THREE.Vector3(...shot.look)), [lx, ly] = disc(i, samples), ap = shot.aperture ?? 0;
          const n = 0.1, far = 2000, top = n * Math.tan((shot.fov * Math.PI) / 360), right = (top * w) / h, dx = lx * ap, dy = ly * ap;
          const hj = halton(i, 2) - 0.5, vj = halton(i, 3) - 0.5, jx = (hj * 2 * right) / (w * res), jy = (vj * 2 * top) / (h * res), sx = (-dx * n) / focus + jx, sy = (-dy * n) / focus + jy;
          cam.translateX(dx); cam.translateY(dy); cam.updateMatrixWorld();
          cam.projectionMatrix.makePerspective(-right + sx, right + sx, top + sy, -top + sy, n, far); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
          r.setRenderTarget(one); r.render(stage.scene, cam);
          r.autoClear = false; add.u.k.value = 1 / samples; add.u.j.value.set(res < 1 ? -hj / (w * res) : 0, res < 1 ? -vj / (h * res) : 0); pass(add, sum); r.autoClear = true;
        }
        const bl = (src: THREE.Texture, dst: THREE.WebGLRenderTarget, x: number, y: number, cut: number) => {blur.u.t.value = src; blur.u.d.value.set(x, y); blur.u.cut.value = cut; pass(blur, dst);};
        bl(sum.texture, b1, 2 / w, 0, 0.6); bl(b1.texture, b2, 0, 4 / h, 0); bl(b2.texture, c1, 12 / w, 0, 0); bl(c1.texture, c2, 0, 16 / h, 0);
        out.u.seed.value = (frame * 37.7) % 911; pass(out, null);
        const gl = r.getContext(); gl.finish();
        if (probe) {const s = stage.at(frame, [0, 0]), c = new THREE.PerspectiveCamera(s.fov, w / h, 0.1, 2000); c.position.set(...s.pos); c.lookAt(...s.look); if (s.roll) c.rotateZ((s.roll * Math.PI) / 180); (window as Told).__lens = {f: frame, t: readScene(stage.scene, c, s, w, h)};}
      };
      setReady(true); 
    })().catch(cancelRender);
    return () => {gone = true;};
  }, []);
  useLayoutEffect(() => {if (ready && kit.current) {kit.current(f); continueRender(handle);}}, [f, ready]);
  return <canvas ref={canvas} width={w} height={h} style={{position: 'absolute', inset: 0, width: w, height: h}}/>;
};
