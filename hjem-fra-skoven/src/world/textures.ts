import * as THREE from 'three';
import { Rng } from '../game/rng';

/** Procedural textures, so the game still needs no image files. */

function valueNoise(rng: Rng, n: number): Float32Array {
  const a = new Float32Array(n * n);
  for (let i = 0; i < a.length; i++) a[i] = rng.next();
  return a;
}

/** Tileable fractal noise in 0..1. */
function fbm(grids: Float32Array[], sizes: number[], u: number, v: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let o = 0; o < grids.length; o++) {
    const n = sizes[o];
    const x = u * n;
    const y = v * n;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const g = (ix: number, iy: number) => grids[o][((iy % n) + n) % n * n + (((ix % n) + n) % n)];
    const top = g(x0, y0) * (1 - sx) + g(x0 + 1, y0) * sx;
    const bot = g(x0, y0 + 1) * (1 - sx) + g(x0 + 1, y0 + 1) * sx;
    sum += (top * (1 - sy) + bot * sy) * amp;
    norm += amp;
    amp *= 0.5;
  }
  return sum / norm;
}

function tex(c: HTMLCanvasElement, repeatX = 1, repeatY = 1, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

export function barkTexture(seed: number, birch = false): THREE.CanvasTexture {
  const rng = new Rng(seed);
  const [c, g] = canvas(128, 256);
  const col = new Float32Array(128);
  for (let x = 0; x < 128; x++) col[x] = rng.next();
  const img = g.createImageData(128, 256);
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 128; x++) {
      const stripe = 0.5 + 0.5 * Math.sin(x * 0.55 + col[(x >> 2) << 2] * 6 + Math.sin(y * 0.03 + x * 0.1) * 1.4);
      const grain = col[(x * 7 + y) % 128];
      let v = birch ? 215 - stripe * 25 - grain * 20 : 70 + stripe * 90 + grain * 40;
      if (birch && ((y * 5 + (x >> 3) * 37) % 41 < 3) && grain > 0.35) v = 40; // dark birch marks
      const i = (y * 128 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return tex(c, 2, 1.5);
}

/** Fur / foliage grain: a soft noise used as the colour map on animals and tree crowns. */
export function grainTexture(seed: number, contrast = 0.35): THREE.CanvasTexture {
  const rng = new Rng(seed);
  const sizes = [8, 16, 32];
  const grids = sizes.map((n) => valueNoise(rng, n));
  const S = 128;
  const [c, g] = canvas(S, S);
  const img = g.createImageData(S, S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const n = fbm(grids, sizes, x / S, y / S);
      const sp = rng.next() * 0.25;
      const v = Math.max(0, Math.min(255, 255 * (1 - contrast + contrast * (n * 1.4 + sp))));
      const i = (y * S + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return tex(c, 2, 2);
}

const cache = new Map<string, THREE.Texture>();

/** Soft round dot (white, alpha falloff) for particles, glints and smoke. Shared and cached. */
export function softDot(hard = 0.0): THREE.Texture {
  const key = 'dot' + hard;
  let t = cache.get(key);
  if (t) return t;
  const [c, g] = canvas(64, 64);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(Math.max(0.05, hard), 'rgba(255,255,255,0.85)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  t = new THREE.CanvasTexture(c);
  cache.set(key, t);
  return t;
}

/** Soft puffy smoke blob (noisy, alpha). Shared and cached. */
export function smokeTexture(): THREE.Texture {
  let t = cache.get('smoke');
  if (t) return t;
  const rng = new Rng(8);
  const [c, g] = canvas(64, 64);
  for (let i = 0; i < 26; i++) {
    const x = 32 + rng.range(-12, 12);
    const y = 32 + rng.range(-12, 12);
    const r = rng.range(8, 18);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.22)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  }
  t = new THREE.CanvasTexture(c);
  cache.set('smoke', t);
  return t;
}

/** Four-point star glint for loot. Shared and cached. */
export function glintTexture(): THREE.Texture {
  let t = cache.get('glint');
  if (t) return t;
  const [c, g] = canvas(64, 64);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 10);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const lg = g.createLinearGradient(32 - dx * 32, 32 - dy * 32, 32 + dx * 32, 32 + dy * 32);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg;
    if (dx) g.fillRect(0, 31, 64, 2);
    else g.fillRect(31, 0, 2, 64);
  }
  t = new THREE.CanvasTexture(c);
  cache.set('glint', t);
  return t;
}

/** Raw meat: dark red with pale fat streaks. Shared and cached. */
export function meatTexture(): THREE.Texture {
  let t = cache.get('meat');
  if (t) return t;
  const rng = new Rng(13);
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#7a1e18';
  g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = `rgba(235,215,190,${rng.range(0.25, 0.6)})`;
    g.lineWidth = rng.range(0.6, 2);
    g.beginPath();
    let x = rng.range(0, 64);
    let y = rng.range(0, 64);
    g.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += rng.range(-14, 14);
      y += rng.range(-6, 6);
      g.lineTo(x, y);
    }
    g.stroke();
  }
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  cache.set('meat', tx);
  return tx;
}
