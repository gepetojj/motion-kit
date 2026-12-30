// One short 3D shot inside a drawn film (references/drawn.md § One shot in 3D): a transparent canvas laid over the drawing, in the drawing's own flat colours and light. A film that is 3D from end to end uses Lens (lens.tsx).
import {useLayoutEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export type Inset = {scene: THREE.Scene; camera: THREE.PerspectiveCamera; /** Puts everything in place at frame f. A pure function of f: frames are drawn in any order. */ at: (f: number) => void};

/** The light of a drawing: the lamp above and to the left as in `lift`, a soft sky, a rim in the film's second colour, and a ground at y = 0 that shows nothing but shadows. `size`: half the width of what casts them. */
export function daylight(scene: THREE.Scene, renderer: THREE.WebGLRenderer, {lamp = '#fff3dd', sky = '#ffffff', ground = '#b9b4c8', rim, shadow = '#1c1726', dark = 0.35, size = 7}: {lamp?: string; sky?: string; ground?: string; rim?: string; shadow?: string; dark?: number; size?: number} = {}) {
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.42; pm.dispose();
  scene.add(new THREE.HemisphereLight(sky, ground, 0.9)); const sun = new THREE.DirectionalLight(lamp, 2.5); sun.position.set(-4.5, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, {left: -size, right: size, top: size, bottom: -size}); scene.add(sun);
  if (rim) {const r = new THREE.DirectionalLight(rim, 1.6); r.position.set(6, 2.5, -4); scene.add(r);}
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({color: shadow, opacity: dark})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
}
/** Toy plastic in a colour of the brand. */
export const plastic = (colour: string, roughness = 0.32) => new THREE.MeshPhysicalMaterial({color: colour, roughness, clearcoat: 0.7, clearcoatRoughness: 0.18});
/** A drawn outline (px, y down, around 0, 0) as a thick body with round edges, `1 / unit` of its size, standing up and facing the camera: the same shape as on the page before. */
export const thick = (outline: readonly (readonly [number, number])[], {unit = 100, depth = 0.34, edge = 0.1}: {unit?: number; depth?: number; edge?: number} = {}) => {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x / unit, -y / unit))), g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelThickness: edge, bevelSize: edge, bevelOffset: -edge, bevelSegments: 10, curveSegments: 12}); g.translate(0, 0, -depth / 2); return g;
};

/** `over`: drawn larger by this much and brought down, for clean edges. `frame`: the film's own frame when it is not useCurrentFrame() (a 60 fps version of a 30 fps film). Mount it only for its shot. */
export const Insert = ({build, frame, over = 1.5}: {build: (renderer: THREE.WebGLRenderer) => Inset | Promise<Inset>; frame?: number; over?: number}) => {
  const now = useCurrentFrame(), f = frame ?? now, {width: w, height: h} = useVideoConfig(), canvas = useRef<HTMLCanvasElement>(null), [kit, setKit] = useState<{r: THREE.WebGLRenderer; s: Inset} | null>(null), [first] = useState(() => delayRender('insert: building the 3D shot', {timeoutInMilliseconds: 120000}));
  useLayoutEffect(() => {
    let gone = false, r: THREE.WebGLRenderer | undefined;
    (async () => {
      r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setSize(w * over, h * over, false); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
      const s = await build(r); if (!gone) setKit({r, s});
    })().catch(cancelRender);
    return () => {gone = true; r?.dispose(); r?.forceContextLoss(); continueRender(first);};
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!kit) return; const c = canvas.current!.getContext('2d')!; kit.s.camera.aspect = w / h; kit.s.at(f); kit.s.camera.updateProjectionMatrix(); kit.r.render(kit.s.scene, kit.s.camera);
    c.clearRect(0, 0, w, h); c.imageSmoothingQuality = 'high'; c.drawImage(kit.r.domElement, 0, 0, w, h); continueRender(first);
  }, [kit, f, w, h, first]);
  return <canvas ref={canvas} width={w} height={h} style={{position: 'absolute', inset: 0}}/>;
};
