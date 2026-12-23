import * as THREE from 'three';

const NOISE = `
  float gHash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float gNoise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(gHash(i), gHash(i + vec2(1, 0)), f.x), mix(gHash(i + vec2(0, 1)), gHash(i + vec2(1, 1)), f.x), f.y);
  }
`;

/**
 * Forest floor: grassy ground and leaf litter blended by the `aLitter` vertex attribute and the photos' own relief,
 * so leaves settle in the hollows instead of cross-fading. Vertex colour tints it. Projected from above in world
 * metres; a second, larger sample breaks up the repeat.
 */
export function groundMaterial(a: THREE.Texture, an: THREE.Texture, b: THREE.Texture, bn: THREE.Texture): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: a, normalMap: an, roughness: 1, metalness: 0 });
  mat.normalScale.set(1.2, 1.2);
  mat.onBeforeCompile = (s) => {
    s.uniforms.uLit = { value: b };
    s.uniforms.uLitN = { value: bn };
    s.vertexShader =
      'attribute float aLitter;\nvarying float vLitter;\n' +
      s.vertexShader.replace(
        '#include <uv_vertex>',
        '#include <uv_vertex>\nvLitter = aLitter;\nvMapUv = vec2(position.x, -position.z) / 2.6;\nvNormalMapUv = vMapUv;',
      );
    s.fragmentShader =
      `uniform sampler2D uLit;\nuniform sampler2D uLitN;\nvarying float vLitter;\nfloat gK;\n${NOISE}` +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `vec3 gA = texture2D(map, vMapUv).rgb;
          vec3 gB = texture2D(uLit, vMapUv * 0.87).rgb;
          vec3 gFar = texture2D(map, vMapUv.yx * 0.171).rgb;
          gA *= mix(vec3(1.0), gFar / vec3(0.24, 0.22, 0.13), 0.45);
          float gN = gNoise(vMapUv * 1.9) * 0.6 + gNoise(vMapUv * 6.1) * 0.4;
          gK = smoothstep(0.38, 0.62, vLitter * 0.95 + (gN - 0.5) * 0.75 + (gB.r - 0.2) * 0.5);
          diffuseColor.rgb *= mix(gA, gB * vec3(0.72, 0.66, 0.6), gK);`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `vec3 mapN = mix(texture2D(normalMap, vNormalMapUv).xyz, texture2D(uLitN, vNormalMapUv * 0.87).xyz, gK) * 2.0 - 1.0;
          mapN.xy *= normalScale;
          normal = normalize(tbn * mapN);`,
        );
  };
  mat.customProgramCacheKey = () => 'ground';
  return mat;
}

/** The trodden path: bare wet earth and leaves, with a ragged edge made by noise. uv = (0..1 across, metres along). */
export function trailMaterial(map: THREE.Texture, normalMap: THREE.Texture, width: number): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map,
    normalMap,
    transparent: true,
    depthWrite: false,
    roughness: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 vTr;\n' +
      s.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>\nvTr = uv;\nvMapUv = vec2(uv.x * ${width.toFixed(2)}, uv.y) / 2.4;\nvNormalMapUv = vMapUv;`,
      );
    s.fragmentShader =
      `varying vec2 vTr;\n${NOISE}` +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float trE = 1.0 - abs(vTr.x * 2.0 - 1.0);
        float trN = gNoise(vec2(vTr.x * 5.0, vTr.y * 1.3)) * 0.6 + gNoise(vec2(vTr.x * 17.0, vTr.y * 4.7)) * 0.4;
        diffuseColor.a = smoothstep(0.1, 0.5, trE + (trN - 0.5) * 0.55);
        // trodden darker and flatter in the middle
        diffuseColor.rgb *= mix(1.0, 0.72, smoothstep(0.35, 0.9, trE));`,
      );
  };
  mat.customProgramCacheKey = () => 'trail';
  return mat;
}
