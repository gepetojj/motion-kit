// Words at a place of the PICTURE inside a 3D scene. `words()` stands in the world, so a new camera pushes a caption out of the frame or behind a thing; `stand` puts it
// where that camera sees it: centre at (x, y) of the picture (0 to 1, from the top left), `depth` units from the camera, `width` of the picture across.
// Called once in `build`, with one Shot, the caption belongs to the world and the camera moves past it. Called in `at`, each time with the Shot you return, it is held to the lens.
// The camera has depth of field: with a wide aperture keep `depth` near the focus distance, or the words blur. Keep things out of the space in front of it.
import * as THREE from 'three';
import type {Shot} from './lens';

export const stand = (e: THREE.Mesh, s: Shot, aspect: number, {x, y, depth, width}: {x: number; y: number; depth: number; width: number}) => {
  const c = new THREE.PerspectiveCamera(s.fov, aspect); c.position.set(...s.pos); c.lookAt(...s.look); if (s.roll) c.rotateZ((s.roll * Math.PI) / 180); c.updateMatrixWorld();
  const h = 2 * depth * Math.tan((s.fov * Math.PI) / 360), w = h * aspect, k = (width * w) / (e.geometry as THREE.PlaneGeometry).parameters.width;
  const m = new THREE.Matrix4().compose(new THREE.Vector3((x - 0.5) * w, (0.5 - y) * h, -depth), new THREE.Quaternion(), new THREE.Vector3(k, k, k)).premultiply(c.matrixWorld);
  if (e.parent) {e.parent.updateWorldMatrix(true, false); m.premultiply(new THREE.Matrix4().copy(e.parent.matrixWorld).invert());}
  m.decompose(e.position, e.quaternion, e.scale);
};
