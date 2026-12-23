import * as THREE from 'three';

/**
 * The photographed textures in public/tex (built by tools/build_textures.py, sources in ASSETS.md).
 * They are loaded once before the game starts and shared by every level: World.dispose must leave them alone,
 * which is what `userData.shared` tells it.
 */
const COLOR = ['oak', 'beech', 'birch', 'spruce', 'fern', 'grass', 'bark_pine', 'bark_oak', 'ground', 'litter', 'trail', 'rock'] as const;
const NORMAL = ['bark_pine_n', 'bark_oak_n', 'ground_n', 'litter_n', 'trail_n', 'rock_n'] as const;
/** Alpha-cut cards: clamped, so the bottom of a branch never bleeds into its tip. */
const CARDS = new Set<string>(['oak', 'beech', 'birch', 'spruce', 'fern', 'grass']);

export type TexName = (typeof COLOR)[number] | (typeof NORMAL)[number];

const store = new Map<TexName, THREE.Texture>();

export async function loadTextures(): Promise<void> {
  const loader = new THREE.TextureLoader();
  const names: TexName[] = [...COLOR, ...NORMAL];
  await Promise.all(
    names.map(async (n) => {
      try {
        const t = await loader.loadAsync(`${import.meta.env.BASE_URL}tex/${n}.webp`);
        t.colorSpace = (COLOR as readonly string[]).includes(n) ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        if (!CARDS.has(n)) t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = CARDS.has(n) ? 2 : 8;
        t.userData.shared = true;
        store.set(n, t);
      } catch {
        console.warn(`texture ${n} is missing`);
      }
    }),
  );
}

let blank: THREE.DataTexture | undefined;

/** A loaded texture; a plain grey one if the file is missing, so the game still runs. */
export function tex(name: TexName): THREE.Texture {
  const t = store.get(name);
  if (t) return t;
  if (!blank) {
    const px = name.endsWith('_n') ? [128, 128, 255, 255] : [128, 128, 128, 255];
    blank = new THREE.DataTexture(new Uint8Array(px), 1, 1);
    blank.needsUpdate = true;
    blank.userData.shared = true;
  }
  return blank;
}
