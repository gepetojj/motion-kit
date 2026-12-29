/** Points of a rounded rectangle, counter-clockwise, centred on 0. No point is repeated: a repeat, even off by 1e-9, dents the bevel of an extrusion. */
export const outline = (w: number, h: number, corner: number, n = 16): [number, number][] => {
  const r = Math.min(corner, w / 2, h / 2), p: [number, number][] = [];
  for (const [sx, sy, a] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]]) for (let i = 0; i <= n; i++) {const t = ((a + (90 * i) / n) * Math.PI) / 180, q: [number, number] = [sx * (w / 2 - r) + r * Math.cos(t), sy * (h / 2 - r) + r * Math.sin(t)], l = p[p.length - 1]; if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 1e-3) p.push(q);}
  const [f, l] = [p[0], p[p.length - 1]]; if (Math.hypot(f[0] - l[0], f[1] - l[1]) < 1e-3) p.pop();
  return p;
};
