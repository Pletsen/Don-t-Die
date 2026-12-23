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

/** Birch bark: papery white with fine horizontal lines and dark, lens-shaped scars. Wraps round the trunk. */
export function birchTexture(seed: number): THREE.CanvasTexture {
  const rng = new Rng(seed);
  const W = 256;
  const H = 512;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#d9d5cb';
  g.fillRect(0, 0, W, H);
  const lens = (x: number, y: number, w: number, h: number, col: string) => {
    g.fillStyle = col;
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
      g.beginPath();
      g.ellipse(x + dx, y + dy, w, h, 0, 0, Math.PI * 2);
      g.fill();
    }
  };
  for (let i = 0; i < 60; i++) lens(rng.range(0, W), rng.range(0, H), rng.range(30, 90), rng.range(10, 40), rng.next() < 0.5 ? 'rgba(180,170,155,0.12)' : 'rgba(255,252,244,0.2)');
  for (let i = 0; i < 420; i++) lens(rng.range(0, W), rng.range(0, H), rng.range(5, 26), rng.range(0.5, 1.3), `rgba(70,58,48,${rng.range(0.25, 0.7)})`);
  for (let i = 0; i < 15; i++) {
    const x = rng.range(0, W);
    const y = rng.range(0, H);
    const w = rng.range(14, 38);
    for (let k = 0; k < 7; k++) lens(x + rng.range(-w, w) * 0.4, y + rng.range(-5, 5), w * rng.range(0.4, 1), rng.range(2, 7), 'rgba(28,23,20,0.75)');
  }
  return tex(c, 0.5, 0.5);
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
  // wispy: fractal noise eaten away towards a ragged edge, so overlapping puffs never read as discs
  const rng = new Rng(8);
  const S = 128;
  const sizes = [4, 8, 16, 32];
  const grids = sizes.map((n) => valueNoise(rng, n));
  const [c, g] = canvas(S, S);
  const img = g.createImageData(S, S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const d = Math.hypot(x / S - 0.5, y / S - 0.5) * 2;
      const n = fbm(grids, sizes, x / S, y / S);
      const a = Math.max(0, Math.min(1, (1 - d) * 1.5 + (n - 0.5) * 1.6 - 0.25));
      const k = (y * S + x) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = 200 + n * 55;
      img.data[k + 3] = 255 * a * a * Math.min(1, (1 - d) * 5) * (d < 1 ? 1 : 0);
    }
  g.putImageData(img, 0, 0);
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
