import * as THREE from 'three';

/**
 * Melts a set of ellipsoids and tapered limbs into one smooth, skinned surface: a signed distance field with smooth
 * unions, turned into triangles with surface nets. Colours and bone weights are blended from the parts near each vertex,
 * so shoulders, haunches and necks flow into each other and bend like skin instead of sliding like stacked balls.
 */
export interface SoftPart {
  bone: number;
  /** Ellipsoid: centre `a`, semi-axes `r`, inverse rotation `q`. Taper: from `a` to `b` with radii r.x and r.y. */
  kind: 'ell' | 'taper';
  a: THREE.Vector3;
  b: THREE.Vector3;
  r: THREE.Vector3;
  q: THREE.Quaternion;
  /** Colour of this part for a surface normal, written to `out`. */
  color: (ny: number, out: THREE.Color) => void;
}

export interface SkinMesh {
  pos: number[];
  nor: number[];
  uv: number[];
  col: number[];
  idx: number[];
  si: number[];
  sw: number[];
}

const _p = new THREE.Vector3();
const _c = new THREE.Color();

const minR = (p: SoftPart) => (p.kind === 'ell' ? Math.min(p.r.x, p.r.y, p.r.z) : Math.min(p.r.x, p.r.y));

function dist(p: SoftPart, x: number, y: number, z: number): number {
  if (p.kind === 'taper') {
    const bx = p.b.x - p.a.x;
    const by = p.b.y - p.a.y;
    const bz = p.b.z - p.a.z;
    const px = x - p.a.x;
    const py = y - p.a.y;
    const pz = z - p.a.z;
    const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
    return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (p.r.x + (p.r.y - p.r.x) * t);
  }
  _p.set(x - p.a.x, y - p.a.y, z - p.a.z).applyQuaternion(p.q);
  const ux = _p.x / p.r.x;
  const uy = _p.y / p.r.y;
  const uz = _p.z / p.r.z;
  const k0 = Math.hypot(ux, uy, uz);
  if (k0 < 1e-4) return -minR(p);
  return (k0 * (k0 - 1)) / Math.hypot(ux / p.r.x, uy / p.r.y, uz / p.r.z);
}

function smin(a: number, b: number, k: number): number {
  const h = Math.max(0, k - Math.abs(a - b)) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/** `cell`: grid size in metres. `blend`: how far bone weights reach across a joint. */
export function buildSkin(parts: SoftPart[], cell: number, blend: number, uvScale: number): SkinMesh {
  const out: SkinMesh = { pos: [], nor: [], uv: [], col: [], idx: [], si: [], sw: [] };
  if (!parts.length) return out;
  // big masses first: a small part then joins with its own small blend radius
  const ps = parts.slice().sort((a, b) => minR(b) - minR(a));
  const ks = ps.map((p) => Math.max(cell * 1.2, minR(p) * 0.75));
  const boxes = ps.map((p, i) => {
    const b = new THREE.Box3();
    if (p.kind === 'taper') {
      const m = Math.max(p.r.x, p.r.y);
      b.setFromPoints([p.a, p.b]).expandByScalar(m);
    } else b.setFromCenterAndSize(p.a, new THREE.Vector3().setScalar(2 * Math.max(p.r.x, p.r.y, p.r.z)));
    return b.expandByScalar(ks[i] + cell * 2);
  });
  const all = new THREE.Box3();
  boxes.forEach((b) => all.union(b));
  const o = all.min;
  const nx = Math.ceil((all.max.x - o.x) / cell) + 1;
  const ny = Math.ceil((all.max.y - o.y) / cell) + 1;
  const nz = Math.ceil((all.max.z - o.z) / cell) + 1;
  const F = new Float32Array(nx * ny * nz).fill(10);
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  ps.forEach((p, n) => {
    const b = boxes[n];
    const lo = [b.min.x - o.x, b.min.y - o.y, b.min.z - o.z].map((v) => Math.max(0, Math.floor(v / cell)));
    const hi = [Math.min(nx - 1, Math.ceil((b.max.x - o.x) / cell)), Math.min(ny - 1, Math.ceil((b.max.y - o.y) / cell)), Math.min(nz - 1, Math.ceil((b.max.z - o.z) / cell))];
    for (let k = lo[2]; k <= hi[2]; k++)
      for (let j = lo[1]; j <= hi[1]; j++)
        for (let i = lo[0]; i <= hi[0]; i++) {
          const q = at(i, j, k);
          F[q] = smin(F[q], dist(p, o.x + i * cell, o.y + j * cell, o.z + k * cell), ks[n]);
        }
  });
  // ---- surface nets: one vertex per cell the surface passes through
  const vid = new Int32Array(nx * ny * nz).fill(-1);
  const c8 = new Float32Array(8);
  const E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  const w: number[] = [];
  const boneD = new Map<number, number>();
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          c8[c] = F[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
          if (c8[c] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let x = 0;
        let y = 0;
        let z = 0;
        let n = 0;
        for (let e = 0; e < 24; e += 2) {
          const a = E[e];
          const b = E[e + 1];
          if (c8[a] < 0 === c8[b] < 0) continue;
          const t = c8[a] / (c8[a] - c8[b]);
          x += (a & 1) + ((b & 1) - (a & 1)) * t;
          y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          z += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
          n++;
        }
        const fx = x / n;
        const fy = y / n;
        const fz = z / n;
        // gradient of the trilinear field = normal
        const lerp3 = (d: number) => {
          const s = [1, 2, 4][d];
          let g = 0;
          for (let c = 0; c < 8; c++) {
            if (c & s) continue;
            const wx = d === 0 ? 1 : c & 1 ? fx : 1 - fx;
            const wy = d === 1 ? 1 : c & 2 ? fy : 1 - fy;
            const wz = d === 2 ? 1 : c & 4 ? fz : 1 - fz;
            g += (c8[c + s] - c8[c]) * wx * wy * wz;
          }
          return g;
        };
        let gx = lerp3(0);
        let gy = lerp3(1);
        let gz = lerp3(2);
        const gl = Math.hypot(gx, gy, gz) || 1;
        gx /= gl;
        gy /= gl;
        gz /= gl;
        const X = o.x + (i + fx) * cell;
        const Y = o.y + (j + fy) * cell;
        const Z = o.z + (k + fz) * cell;
        vid[at(i, j, k)] = out.pos.length / 3;
        out.pos.push(X, Y, Z);
        out.nor.push(gx, gy, gz);
        // the coat streaks run backwards and down
        out.uv.push((Y * 0.8 + Math.abs(X) * 0.8 - Z * 0.35) * uvScale, (Z + Y * 0.55) * uvScale);
        // ---- colour and bone weights from the parts around the vertex
        let dm = Infinity;
        boneD.clear();
        ps.forEach((p, q) => {
          const d = boxes[q].min.x > X || boxes[q].max.x < X || boxes[q].min.y > Y || boxes[q].max.y < Y || boxes[q].min.z > Z || boxes[q].max.z < Z ? 9 : dist(p, X, Y, Z);
          w[q] = d;
          dm = Math.min(dm, d);
          const old = boneD.get(p.bone);
          if (old === undefined || d < old) boneD.set(p.bone, d);
        });
        let r = 0;
        let g = 0;
        let b = 0;
        let ws = 0;
        ps.forEach((p, q) => {
          if (w[q] > 8) return;
          const ww = Math.exp((dm - w[q]) / (cell * 0.7));
          if (ww < 0.01) return;
          p.color(gy, _c);
          r += _c.r * ww;
          g += _c.g * ww;
          b += _c.b * ww;
          ws += ww;
        });
        out.col.push(r / ws, g / ws, b / ws);
        const best = [...boneD.entries()]
          .map(([bn, d]) => [bn, Math.pow(Math.max(0, 1 - (d - dm) / blend), 2)] as const)
          .sort((a2, b2) => b2[1] - a2[1])
          .slice(0, 4);
        const sum = best.reduce((s, e) => s + e[1], 0);
        for (let q = 0; q < 4; q++) {
          out.si.push(best[q]?.[0] ?? 0);
          out.sw.push((best[q]?.[1] ?? 0) / sum);
        }
      }
  // ---- quads across every grid edge that crosses the surface
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) out.idx.push(a, c, b, a, d, c);
    else out.idx.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = F[at(i, j, k)] < 0;
        if (s !== F[at(i + 1, j, k)] < 0) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], !s);
        if (s !== F[at(i, j + 1, k)] < 0) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], !s);
        if (s !== F[at(i, j, k + 1)] < 0) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], !s);
      }
  return out;
}
