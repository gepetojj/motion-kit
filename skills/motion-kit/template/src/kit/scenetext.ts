// What is written inside a 3D scene, and where the picture shows it: `npm run check` cannot read a canvas, so words() and litPanel() say it here. An object of your own that carries text
// joins in with one line, in units of its own plane: mesh.userData.read = () => [{text: 'Top. Desde 1994.', line: 'Top. Desde 1994.', box: [x0, y0, x1, y1]}]. Return [] while nothing can be read;
// `bleed: true` on text meant to be cut. What stands in front of the words is not known here: check reads the contrast from the picture, and the eye does the rest.
import * as THREE from 'three';
import type {Shot} from './lens';

export type Written = {text: string; line: string; box: [number, number, number, number]; bleed?: boolean};
export type Seen = {text: string; line: string; x: number; y: number; w: number; h: number; bleed: boolean; soft: number};

/** How far (x, y, z) lies along the view of a shot. */
const depthOf = (p: THREE.Vector3, s: Shot) => {const a = new THREE.Vector3(...s.pos), d = new THREE.Vector3(...s.look).sub(a).normalize(); return p.clone().sub(a).dot(d);};
/** The shot with its focus on a thing: for the shot whose words are read. Return it from `at`. */
export const focusOn = (e: THREE.Object3D, s: Shot): Shot => {e.updateWorldMatrix(true, false); return {...s, focus: depthOf(new THREE.Vector3().setFromMatrixPosition(e.matrixWorld), s)};};

/** The texts a camera sees, in px of a w × h picture. `soft`: the radius of the blur, as a share of the height of the line. */
export const readScene = (scene: THREE.Object3D, cam: THREE.PerspectiveCamera, s: Shot, w: number, h: number): Seen[] => {
  const out: Seen[] = []; scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
  scene.traverseVisible((e) => {
    const read = e.userData.read as undefined | (() => Written[]); if (!read) return;
    const m = (e as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m) && m.transparent && m.opacity < 0.15) return;
    for (const t of read()) {
      const [x0, y0, x1, y1] = t.box, at = (x: number, y: number) => new THREE.Vector3(x, y, 0).applyMatrix4(e.matrixWorld), c = at((x0 + x1) / 2, (y0 + y1) / 2);
      const n = new THREE.Vector3(0, 0, 1).transformDirection(e.matrixWorld), eye = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld);
      if (eye.clone().sub(c).dot(n) <= 0) continue;
      const corners = [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)]; if (corners.some((p) => depthOf(p, s) <= 0.1)) continue;
      const q = corners.map((p) => p.clone().project(cam)).map((p) => [((p.x + 1) / 2) * w, ((1 - p.y) / 2) * h]), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys), W = Math.max(...xs) - x, H = Math.max(...ys) - y;
      if (W < 2 || H < 2 || x > w || y > h || x + W < 0 || y + H < 0) continue;
      const d = depthOf(c, s), focus = s.focus ?? new THREE.Vector3(...s.pos).distanceTo(new THREE.Vector3(...s.look)), tall = corners[0].distanceTo(corners[3]);
      out.push({text: t.text, line: t.line, x: Math.round(x), y: Math.round(y), w: Math.round(W), h: Math.round(H), bleed: Boolean(t.bleed || e.userData.bleed), soft: +(((s.aperture ?? 0) * Math.abs(d - focus)) / focus / tall).toFixed(4)});
    }
  });
  return out;
};
