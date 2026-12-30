import * as THREE from 'three'
import { fbm3, hash3 } from '@/lib/mars3d'

// =========================================================================
// PHOTOREALISTIC ENVIRONMENT HELPERS (Water Shader, Rock PBR, Mist & Dust)
// =========================================================================

export interface RockPBRMaps {
  map: THREE.CanvasTexture
  normalMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
  dispose: () => void
}

/**
 * Generates seamless 512x512 geological PBR maps (albedo, tangent normal, roughness)
 * with layered strata, fractures, and mineral variation for Earth rocky mountains.
 */
export function createGeologicalRockMaps(): RockPBRMaps {
  const size = 512
  const heightField = new Float32Array(size * size)

  const aCanvas = document.createElement('canvas')
  aCanvas.width = size
  aCanvas.height = size
  const aCtx = aCanvas.getContext('2d')!
  const aImg = aCtx.createImageData(size, size)

  const rCanvas = document.createElement('canvas')
  rCanvas.width = size
  rCanvas.height = size
  const rCtx = rCanvas.getContext('2d')!
  const rImg = rCtx.createImageData(size, size)

  const aData = aImg.data
  const rData = rImg.data

  for (let y = 0; y < size; y++) {
    const ay = (y / size) * Math.PI * 2
    const sy = Math.sin(ay)
    const cy = Math.cos(ay)
    for (let x = 0; x < size; x++) {
      const ax = (x / size) * Math.PI * 2
      const sx = Math.sin(ax)
      const cx = Math.cos(ax)

      // Seamless periodic sampling
      const macro = fbm3(cx * 2.2 + 1.1, cy * 2.2 + 0.6, sx * 1.5 + sy * 1.5, 4)
      const mid = fbm3(cx * 5.2 - sx * 2.1, cy * 5.2 + sy * 2.1, 2.7, 4)
      const fine = fbm3(cx * 14.0 + sy * 4.0, cy * 14.0 - sx * 4.0, 5.1, 3)

      // Stratified horizontal sedimentary / metamorphic bedding
      const warp = (macro - 0.5) * 1.4 + (mid - 0.5) * 0.45
      const strata = Math.sin(ay * 7.0 + warp * 5.2) * 0.5 + 0.5
      const crackRaw = Math.abs(mid - 0.5)
      const crack = crackRaw < 0.036 ? 0.42 + (crackRaw / 0.036) * 0.58 : 1.0
      const grain = hash3(x * 0.9, y * 0.9, 7.3)

      const h = (0.35 + macro * 0.28 + strata * 0.22 + fine * 0.15) * crack
      heightField[y * size + x] = h

      // Natural rock mineral color (cool slate-grey blended with warm granite-umber strata)
      const warmMask = Math.max(0, Math.min(1, strata * 0.75 + (macro - 0.4) * 0.5))
      let r = (92 + warmMask * 38 + (fine - 0.5) * 28 + (grain - 0.5) * 10) * (0.62 + h * 0.5)
      let g = (86 + warmMask * 26 + (fine - 0.5) * 24 + (grain - 0.5) * 10) * (0.62 + h * 0.5)
      let b = (82 + warmMask * 14 + (fine - 0.5) * 20 + (grain - 0.5) * 8) * (0.62 + h * 0.5)

      // Dark mineral staining in fractures
      r *= 0.65 + crack * 0.35
      g *= 0.65 + crack * 0.35
      b *= 0.68 + crack * 0.32

      const idx = (y * size + x) * 4
      aData[idx] = Math.max(0, Math.min(255, r))
      aData[idx + 1] = Math.max(0, Math.min(255, g))
      aData[idx + 2] = Math.max(0, Math.min(255, b))
      aData[idx + 3] = 255

      // Matte rock roughness (0.76 - 0.97) with slightly smoother quartz/cleavage planes
      const rough = Math.max(190, Math.min(250, 224 + (fine - 0.5) * 26 - warmMask * 18 + (1 - crack) * 22))
      rData[idx] = rough
      rData[idx + 1] = rough
      rData[idx + 2] = rough
      rData[idx + 3] = 255
    }
  }

  aCtx.putImageData(aImg, 0, 0)
  rCtx.putImageData(rImg, 0, 0)

  // Compute tangent-space normal map from heightField via Sobel gradient
  const nCanvas = document.createElement('canvas')
  nCanvas.width = size
  nCanvas.height = size
  const nCtx = nCanvas.getContext('2d')!
  const nImg = nCtx.createImageData(size, size)
  const nData = nImg.data
  const strength = 3.2

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size
    const yp = (y + 1) % size
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size
      const xp = (x + 1) % size

      const hL = heightField[y * size + xm]
      const hR = heightField[y * size + xp]
      const hD = heightField[ym * size + x]
      const hU = heightField[yp * size + x]

      let nx = (hL - hR) * strength
      let ny = (hD - hU) * strength
      let nz = 1.0
      const invLen = 1.0 / Math.hypot(nx, ny, nz)
      nx *= invLen
      ny *= invLen
      nz *= invLen

      const idx = (y * size + x) * 4
      nData[idx] = Math.floor((nx * 0.5 + 0.5) * 255)
      nData[idx + 1] = Math.floor((ny * 0.5 + 0.5) * 255)
      nData[idx + 2] = Math.floor((nz * 0.5 + 0.5) * 255)
      nData[idx + 3] = 255
    }
  }
  nCtx.putImageData(nImg, 0, 0)

  const map = new THREE.CanvasTexture(aCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.repeat.set(22, 8)
  map.anisotropy = 4

  const normalMap = new THREE.CanvasTexture(nCanvas)
  normalMap.wrapS = THREE.RepeatWrapping
  normalMap.wrapT = THREE.RepeatWrapping
  normalMap.repeat.set(22, 8)
  normalMap.anisotropy = 4

  const roughnessMap = new THREE.CanvasTexture(rCanvas)
  roughnessMap.wrapS = THREE.RepeatWrapping
  roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(22, 8)
  roughnessMap.anisotropy = 4

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose()
      normalMap.dispose()
      roughnessMap.dispose()
    },
  }
}

/**
 * Generates seamless 512x512 rough earthy ground PBR maps (dirt, gravel, small pebbles, dry grass & moss).
 */
export function createRoughEarthGroundMaps(): RockPBRMaps {
  const size = 512
  const heightField = new Float32Array(size * size)

  const aCanvas = document.createElement('canvas')
  aCanvas.width = size
  aCanvas.height = size
  const aCtx = aCanvas.getContext('2d')!
  const aImg = aCtx.createImageData(size, size)

  const rCanvas = document.createElement('canvas')
  rCanvas.width = size
  rCanvas.height = size
  const rCtx = rCanvas.getContext('2d')!
  const rImg = rCtx.createImageData(size, size)

  const aData = aImg.data
  const rData = rImg.data

  for (let y = 0; y < size; y++) {
    const ay = (y / size) * Math.PI * 2
    const sy = Math.sin(ay)
    const cy = Math.cos(ay)
    for (let x = 0; x < size; x++) {
      const ax = (x / size) * Math.PI * 2
      const sx = Math.sin(ax)
      const cx = Math.cos(ax)

      const macro = fbm3(cx * 2.4 + 0.7, cy * 2.4 - 1.2, sx * 1.9 + sy * 1.9, 4)
      const clod = fbm3(cx * 6.5 - sx * 3.1, cy * 6.5 + sy * 3.1, 4.3, 4)
      const grit = fbm3(cx * 16.0 + sy * 5.0, cy * 16.0 - sx * 5.0, 2.1, 3)
      const pebbleHash = hash3(x * 0.45, y * 0.45, 9.7)
      const micro = hash3(x * 1.3, y * 1.3, 3.3)
      const pebble = pebbleHash > 0.965 ? (pebbleHash - 0.965) / 0.035 : 0

      // High-relief rough soil + clods + gravel + pebbles
      const h = macro * 0.25 + clod * 0.30 + grit * 0.28 + micro * 0.12 + pebble * 0.45
      heightField[y * size + x] = h

      // Earthy base: dark loam soil mixed with muted olive moss & warm dusty gravel
      const mossPatch = Math.max(0, Math.min(1, (macro - 0.46) * 2.8))
      let r = 82 + (clod - 0.5) * 34 + (grit - 0.5) * 26 + (micro - 0.5) * 14
      let g = 74 + (clod - 0.5) * 28 + (grit - 0.5) * 22 + (micro - 0.5) * 12
      let b = 56 + (clod - 0.5) * 20 + (grit - 0.5) * 16 + (micro - 0.5) * 10

      r = r * (1 - mossPatch * 0.48) + 64 * (mossPatch * 0.48)
      g = g * (1 - mossPatch * 0.48) + 86 * (mossPatch * 0.48)
      b = b * (1 - mossPatch * 0.48) + 48 * (mossPatch * 0.48)

      // Scattered lighter gravel stones
      if (pebble > 0) {
        const stone = 0.55 + pebble * 0.45
        r = r * (1 - pebble * 0.7) + 122 * stone * (pebble * 0.7)
        g = g * (1 - pebble * 0.7) + 114 * stone * (pebble * 0.7)
        b = b * (1 - pebble * 0.7) + 100 * stone * (pebble * 0.7)
      }

      const shade = 0.74 + h * 0.36
      const idx = (y * size + x) * 4
      aData[idx] = Math.max(0, Math.min(255, r * shade))
      aData[idx + 1] = Math.max(0, Math.min(255, g * shade))
      aData[idx + 2] = Math.max(0, Math.min(255, b * shade))
      aData[idx + 3] = 255

      // Very matte rough soil (0.86 - 0.99)
      const rough = Math.max(214, Math.min(252, 238 + (grit - 0.5) * 24 - pebble * 22))
      rData[idx] = rough
      rData[idx + 1] = rough
      rData[idx + 2] = rough
      rData[idx + 3] = 255
    }
  }

  aCtx.putImageData(aImg, 0, 0)
  rCtx.putImageData(rImg, 0, 0)

  const nCanvas = document.createElement('canvas')
  nCanvas.width = size
  nCanvas.height = size
  const nCtx = nCanvas.getContext('2d')!
  const nImg = nCtx.createImageData(size, size)
  const nData = nImg.data
  const strength = 4.6

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size
    const yp = (y + 1) % size
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size
      const xp = (x + 1) % size

      const hL = heightField[y * size + xm]
      const hR = heightField[y * size + xp]
      const hD = heightField[ym * size + x]
      const hU = heightField[yp * size + x]

      let nx = (hL - hR) * strength
      let ny = (hD - hU) * strength
      let nz = 1.0
      const invLen = 1.0 / Math.hypot(nx, ny, nz)
      nx *= invLen
      ny *= invLen
      nz *= invLen

      const idx = (y * size + x) * 4
      nData[idx] = Math.floor((nx * 0.5 + 0.5) * 255)
      nData[idx + 1] = Math.floor((ny * 0.5 + 0.5) * 255)
      nData[idx + 2] = Math.floor((nz * 0.5 + 0.5) * 255)
      nData[idx + 3] = 255
    }
  }
  nCtx.putImageData(nImg, 0, 0)

  const map = new THREE.CanvasTexture(aCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.repeat.set(22, 22)
  map.anisotropy = 4

  const normalMap = new THREE.CanvasTexture(nCanvas)
  normalMap.wrapS = THREE.RepeatWrapping
  normalMap.wrapT = THREE.RepeatWrapping
  normalMap.repeat.set(22, 22)
  normalMap.anisotropy = 4

  const roughnessMap = new THREE.CanvasTexture(rCanvas)
  roughnessMap.wrapS = THREE.RepeatWrapping
  roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(22, 22)
  roughnessMap.anisotropy = 4

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose()
      normalMap.dispose()
      roughnessMap.dispose()
    },
  }
}

// =========================================================================
// PHOTOREALISTIC ANIMATED WATER SHADER (Waves, Fresnel, Mountain/Sky/Cloud Reflections)
// =========================================================================

export interface WaterShaderUniforms {
  [uniform: string]: THREE.IUniform<unknown>
  uTime: { value: number }
  uSunDir: { value: THREE.Vector3 }
  uSunColor: { value: THREE.Color }
  uSkyZenith: { value: THREE.Color }
  uSkyHorizon: { value: THREE.Color }
  uDeepColor: { value: THREE.Color }
  uShallowColor: { value: THREE.Color }
  uFogColor: { value: THREE.Color }
  uFogDensity: { value: number }
  uPondRadius: { value: number }
}

const waterVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPondRadius;
  varying vec3 vWorldPos;
  varying vec2 vLocalPos;
  varying float vEdgeFactor;

  void main() {
    vLocalPos = position.xy;
    float radial = length(position.xy) / max(0.001, uPondRadius);
    // 0 at shoreline, 1 near center (dampens wave height smoothly at the banks)
    vEdgeFactor = clamp(1.0 - radial, 0.0, 1.0);
    float edgeMask = smoothstep(0.0, 0.25, vEdgeFactor);

    vec3 pos = position;
    // Gentle organic vertical wave displacement (calm alpine pond)
    float w1 = sin(pos.x * 1.15 + uTime * 1.15) * cos(pos.y * 0.92 - uTime * 0.85);
    float w2 = sin((pos.x * 0.72 - pos.y * 1.38) * 1.65 + uTime * 1.75);
    pos.z += (w1 * 0.032 + w2 * 0.016) * edgeMask;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const waterFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyZenith;
  uniform vec3 uSkyHorizon;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uPondRadius;

  varying vec3 vWorldPos;
  varying vec2 vLocalPos;
  varying float vEdgeFactor;

  // Lightweight procedural value noise for distorted cloud & ripple reflections
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm2(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p = p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  // Multi-frequency animated surface normal with gentle shoreline ripples
  vec3 computeWaterNormal(vec2 wp, float t, float edgeDist) {
    // 5 layered directional wave frequencies (macro swell -> micro wind ripples)
    float h = 0.0;
    vec2 d = vec2(0.0);

    vec2 k1 = vec2(0.75, 0.42);
    float p1 = dot(wp, k1) * 1.15 + t * 1.35;
    d += k1 * cos(p1) * 0.055;

    vec2 k2 = vec2(-0.55, 0.88);
    float p2 = dot(wp, k2) * 1.75 + t * 1.85;
    d += k2 * cos(p2) * 0.038;

    vec2 k3 = vec2(0.92, -0.64);
    float p3 = dot(wp, k3) * 2.65 - t * 2.15;
    d += k3 * cos(p3) * 0.024;

    // Fine travelling capillary ripples
    vec2 ripUv1 = wp * 0.85 + vec2(t * 0.18, -t * 0.12);
    vec2 ripUv2 = wp * 1.65 - vec2(t * 0.14, t * 0.22);
    float eps = 0.08;
    float rC = vnoise(ripUv1) * 0.6 + vnoise(ripUv2) * 0.4;
    float rX = vnoise(ripUv1 + vec2(eps, 0.0)) * 0.6 + vnoise(ripUv2 + vec2(eps, 0.0)) * 0.4;
    float rZ = vnoise(ripUv1 + vec2(0.0, eps)) * 0.6 + vnoise(ripUv2 + vec2(0.0, eps)) * 0.4;
    d += vec2(rX - rC, rZ - rC) * 0.26;

    // Subtle concentric shoreline lapping ripples
    float shoreRing = sin(edgeDist * 11.0 - t * 2.4) * exp(-edgeDist * 3.8) * 0.045;
    vec2 radialDir = normalize(vLocalPos + vec2(0.0001));
    d += radialDir * shoreRing;

    return normalize(vec3(-d.x, 1.0, -d.y));
  }

  // Reflections of surrounding sky, drifting cumulus clouds, forest belt & mountain silhouette
  vec3 sampleEnvironmentReflection(vec3 R, float t) {
    float elev = clamp(R.y, 0.0, 1.0);
    float az = atan(R.z, R.x);

    // 1. Sky dome gradient
    vec3 skyCol = mix(uSkyHorizon, uSkyZenith, pow(elev, 0.52));

    // 2. Soft drifting cumulus cloud reflections
    vec2 cloudUv = R.xz / (elev + 0.18) * 0.9 + vec2(t * 0.012, t * 0.005);
    float cloud = fbm2(cloudUv);
    float cloudMask = smoothstep(0.46, 0.78, cloud) * smoothstep(0.04, 0.26, elev);
    vec3 cloudLit = mix(vec3(0.76, 0.84, 0.95), vec3(1.0, 0.99, 0.97), smoothstep(0.45, 0.82, cloud));
    skyCol = mix(skyCol, cloudLit, cloudMask * 0.78);

    // 3. Distant snowy alpine peaks & nearer rocky mountain range silhouette
    float farMtn = 0.095
      + 0.095 * fbm2(vec2(az * 2.4 + 3.1, 1.4))
      + 0.045 * abs(sin(az * 7.0 + 0.8));
    float nearMtn = 0.048
      + 0.068 * fbm2(vec2(az * 3.6 - 1.2, 4.2))
      + 0.025 * sin(az * 11.0);

    vec3 col = skyCol;
    if (elev < farMtn) {
      float snowLine = smoothstep(farMtn - 0.055, farMtn - 0.012, elev);
      vec3 alpineCol = mix(vec3(0.28, 0.34, 0.44), vec3(0.86, 0.91, 0.98), snowLine);
      // Atmospheric haze on reflected far peaks
      col = mix(alpineCol, uSkyHorizon, 0.42);
    }
    if (elev < nearMtn) {
      float ridgeShade = 0.72 + 0.28 * fbm2(vec2(az * 8.0, elev * 14.0));
      vec3 rockCol = vec3(0.24, 0.21, 0.18) * ridgeShade;
      // Dark pine forest band reflected right along the base of the mountain
      float forestMask = 1.0 - smoothstep(0.012, 0.036, elev);
      vec3 forestCol = vec3(0.08, 0.18, 0.10);
      vec3 mtnCol = mix(rockCol, forestCol, forestMask);
      col = mix(mtnCol, uSkyHorizon, 0.22);
    }

    // 4. Sun reflection halo
    float sunDot = max(dot(R, normalize(uSunDir)), 0.0);
    col += uSunColor * pow(sunDot, 28.0) * 0.45;

    return col;
  }

  void main() {
    vec3 V = normalize(cameraPosition - vWorldPos);
    float edgeDist = clamp(vEdgeFactor * uPondRadius, 0.0, uPondRadius);
    vec3 N = computeWaterNormal(vWorldPos.xz, uTime, edgeDist);

    // Physically based Fresnel (F0 = 0.02 for clear water)
    float NdotV = max(dot(N, V), 0.001);
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 4.2);

    // Reflected sky, clouds, mountains & sun distorted dynamically by wave normal N
    vec3 R = reflect(-V, N);
    R.y = max(0.01, R.y);
    vec3 reflColor = sampleEnvironmentReflection(R, uTime);

    // Depth-based water absorption color (shallow warm-teal bank -> deep alpine sapphire)
    float depth = smoothstep(0.0, 0.75, vEdgeFactor);
    vec3 waterBody = mix(uShallowColor, uDeepColor, depth);

    // Subtle caustics shimmer on shallow submerged pond bed
    float caust = fbm2(vWorldPos.xz * 1.8 + vec2(uTime * 0.28, -uTime * 0.22));
    waterBody += vec3(0.08, 0.16, 0.18) * pow(caust, 2.0) * (1.0 - depth * 0.75);

    // Combine body & distorted reflection via Fresnel
    vec3 color = mix(waterBody, reflColor, clamp(fresnel * 1.15 + 0.12, 0.0, 0.94));

    // Crisp sun specular highlights sweeping across ripples
    vec3 L = normalize(uSunDir);
    vec3 H = normalize(L + V);
    float NdotH = max(dot(N, H), 0.0);
    float specBroad = pow(NdotH, 64.0) * 0.35;
    float specSharp = pow(NdotH, 320.0) * 1.9;
    color += uSunColor * (specBroad + specSharp);

    // Subtle delicate foam / glint right at shoreline
    float shoreFoam = smoothstep(0.11, 0.0, vEdgeFactor) *
      (0.35 + 0.65 * vnoise(vWorldPos.xz * 2.5 + uTime * 0.4));
    color = mix(color, vec3(0.84, 0.92, 0.96), shoreFoam * 0.22);

    // Match scene exponential atmospheric fog
    float distToCam = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(distToCam * uFogDensity, 2.0));
    color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

    // Realistic feathered edge transparency so pond blends invisibly into damp earth & pebbles
    float edgeFade = smoothstep(0.0, 0.24, vEdgeFactor);
    float alpha = mix(0.0, 0.96, edgeFade);
    alpha = clamp(alpha + fresnel * 0.12 * edgeFade, 0.0, 0.98);

    gl_FragColor = vec4(color, alpha);
  }
`

export function createRealisticWaterMaterial(pondRadius: number, sunDir: THREE.Vector3): {
  material: THREE.ShaderMaterial
  uniforms: WaterShaderUniforms
} {
  const uniforms: WaterShaderUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: sunDir.clone().normalize() },
    uSunColor: { value: new THREE.Color(0xfff4d6) },
    uSkyZenith: { value: new THREE.Color(0x4b7cc2) },
    uSkyHorizon: { value: new THREE.Color(0xc2d5e8) },
    uDeepColor: { value: new THREE.Color(0x0a262e) },
    uShallowColor: { value: new THREE.Color(0x284b49) },
    uFogColor: { value: new THREE.Color(0xc2d5e8) },
    uFogDensity: { value: 0.0046 },
    uPondRadius: { value: pondRadius },
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: waterVertexShader,
    fragmentShader: waterFragmentShader,
    transparent: true,
    depthWrite: false,
  })

  return { material, uniforms }
}

// =========================================================================
// SOFT ATMOSPHERIC MIST & MARTIAN DUST PARTICLE SYSTEMS
// =========================================================================

export function createSoftMistTexture(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  const data = img.data

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x / size - 0.5) * 2
      const dy = (y / size - 0.5) * 2
      const r = Math.hypot(dx, dy)
      const falloff = Math.max(0, 1 - r)
      const smooth = falloff * falloff * (3 - 2 * falloff)
      const n = fbm3(dx * 2.2 + 1.3, dy * 2.2 - 0.9, 0.7, 3)
      const alpha = Math.max(0, Math.min(255, smooth * (0.45 + n * 0.75) * 255))
      const idx = (y * size + x) * 4
      data[idx] = 255
      data[idx + 1] = 255
      data[idx + 2] = 255
      data[idx + 3] = alpha
    }
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.generateMipmaps = true
  return tex
}

/**
 * Low-lying volumetric-feeling atmospheric ground mist encircling Earth mountains.
 */
export function createEarthGroundMist(mistTex: THREE.CanvasTexture, isMobile: boolean): {
  group: THREE.Group
  disposables: Array<THREE.BufferGeometry | THREE.Material>
} {
  const group = new THREE.Group()
  const count = isMobile ? 22 : 38
  const planeGeo = new THREE.PlaneGeometry(1, 1)
  const mistMat = new THREE.MeshBasicMaterial({
    map: mistTex,
    color: 0xd8e6f5,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  })

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (hash3(i, 2.1, 4.3) - 0.5) * 0.25
    const dist = 76 + hash3(i, 5.4, 1.7) * 95
    const m = new THREE.Mesh(planeGeo, mistMat)
    m.position.set(Math.cos(angle) * dist, 1.4 + hash3(i, 3.2, 6.1) * 11.5, Math.sin(angle) * dist)
    const w = 95 + hash3(i, 1.1, 8.2) * 85
    const h = 24 + hash3(i, 7.3, 2.4) * 20
    m.scale.set(w, h, 1)
    m.lookAt(0, m.position.y, 0)
    group.add(m)
  }

  return { group, disposables: [planeGeo, mistMat] }
}

/**
 * Subtle drifting Martian dust atmosphere particles across the canyon.
 */
export function createMarsDustParticles(mistTex: THREE.CanvasTexture, isMobile: boolean): {
  points: THREE.Points
  update: (delta: number) => void
  dispose: () => void
} {
  const count = isMobile ? 180 : 380
  const positions = new Float32Array(count * 3)
  const speeds = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const angle = hash3(i, 1.2, 3.4) * Math.PI * 2
    const dist = 12 + Math.pow(hash3(i, 5.6, 7.8), 0.7) * 115
    positions[i * 3] = Math.cos(angle) * dist
    positions[i * 3 + 1] = 0.6 + hash3(i, 2.3, 6.5) * 26
    positions[i * 3 + 2] = Math.sin(angle) * dist
    speeds[i] = 1.4 + hash3(i, 9.1, 4.2) * 2.4
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const mat = new THREE.PointsMaterial({
    map: mistTex,
    color: 0xd9845a,
    size: isMobile ? 2.4 : 2.1,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    sizeAttenuation: true,
  })

  const points = new THREE.Points(geo, mat)

  const update = (delta: number) => {
    const pos = geo.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    const dt = Math.min(delta, 0.05)
    for (let i = 0; i < count; i++) {
      let x = arr[i * 3] + speeds[i] * dt
      let y = arr[i * 3 + 1] + Math.sin(x * 0.05 + i) * 0.35 * dt
      let z = arr[i * 3 + 2] + speeds[i] * 0.32 * dt
      if (x > 125) x = -125
      if (z > 125) z = -125
      if (y < 0.4) y = 26
      if (y > 27) y = 0.6
      arr[i * 3] = x
      arr[i * 3 + 1] = y
      arr[i * 3 + 2] = z
    }
    pos.needsUpdate = true
  }

  return {
    points,
    update,
    dispose: () => {
      geo.dispose()
      mat.dispose()
    },
  }
}

// =========================================================================
// EARTH WIND SYSTEM (Subtle Wind Streaks + Sunlit Airborne Motes)
// =========================================================================

export function createEarthWindSystem(mistTex: THREE.CanvasTexture, isMobile: boolean): {
  group: THREE.Group
  update: (delta: number, time: number) => void
  dispose: () => void
} {
  const group = new THREE.Group()

  // 1. Soft tapered wind streak texture
  const streakCanvas = document.createElement('canvas')
  streakCanvas.width = 128
  streakCanvas.height = 16
  const sCtx = streakCanvas.getContext('2d')!
  const sGrad = sCtx.createLinearGradient(0, 0, 128, 0)
  sGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0)')
  sGrad.addColorStop(0.28, 'rgba(235, 245, 255, 0.55)')
  sGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.72)')
  sGrad.addColorStop(0.85, 'rgba(225, 240, 255, 0.25)')
  sGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0)')
  sCtx.fillStyle = sGrad
  sCtx.beginPath()
  sCtx.ellipse(64, 8, 62, 4.5, 0, 0, Math.PI * 2)
  sCtx.fill()
  const streakTex = new THREE.CanvasTexture(streakCanvas)

  const streakCount = isMobile ? 16 : 30
  const streakGeo = new THREE.PlaneGeometry(1, 1)
  const streakMat = new THREE.MeshBasicMaterial({
    map: streakTex,
    color: 0xeef6ff,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  })

  interface StreakInfo {
    mesh: THREE.Mesh
    speed: number
    baseY: number
    phase: number
    baseLen: number
  }
  const streaks: StreakInfo[] = []
  for (let i = 0; i < streakCount; i++) {
    const m = new THREE.Mesh(streakGeo, streakMat)
    const len = 8 + hash3(i, 1.3, 4.7) * 14
    const h = 0.14 + hash3(i, 2.8, 6.1) * 0.18
    const by = 0.5 + hash3(i, 5.1, 3.2) * 16
    m.position.set(
      (hash3(i, 4.2, 8.9) - 0.5) * 140,
      by,
      (hash3(i, 7.6, 2.4) - 0.5) * 110
    )
    m.scale.set(len, h, 1)
    m.rotation.y = 0.22
    group.add(m)
    streaks.push({
      mesh: m,
      speed: 14 + hash3(i, 3.3, 9.1) * 16,
      baseY: by,
      phase: hash3(i, 6.4, 1.5) * Math.PI * 2,
      baseLen: len,
    })
  }

  // 2. Sunlit drifting pollen / atmospheric breeze motes
  const moteCount = isMobile ? 90 : 180
  const motePositions = new Float32Array(moteCount * 3)
  const moteSpeeds = new Float32Array(moteCount)
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (hash3(i, 8.1, 2.2) - 0.5) * 130
    motePositions[i * 3 + 1] = 0.2 + hash3(i, 1.7, 5.3) * 20
    motePositions[i * 3 + 2] = (hash3(i, 3.9, 7.6) - 0.5) * 100
    moteSpeeds[i] = 3.2 + hash3(i, 4.4, 6.6) * 5.2
  }
  const moteGeo = new THREE.BufferGeometry()
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
  const moteMat = new THREE.PointsMaterial({
    map: mistTex,
    color: 0xfff5dc,
    size: isMobile ? 0.55 : 0.45,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    sizeAttenuation: true,
  })
  const motes = new THREE.Points(moteGeo, moteMat)
  group.add(motes)

  const update = (delta: number, time: number) => {
    const dt = Math.min(delta, 0.05)
    const gust = 0.85 + 0.35 * Math.sin(time * 0.55) + 0.15 * Math.sin(time * 1.4)

    for (let i = 0; i < streaks.length; i++) {
      const s = streaks[i]
      s.mesh.position.x += s.speed * gust * dt
      s.mesh.position.z -= s.speed * 0.22 * gust * dt
      s.mesh.position.y = s.baseY + Math.sin(time * 1.3 + s.phase) * 0.45
      if (s.mesh.position.x > 78) {
        s.mesh.position.x = -78
        s.mesh.position.z = (hash3(i, time * 0.1, 2.7) - 0.5) * 95
      }
    }

    const pos = moteGeo.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    for (let i = 0; i < moteCount; i++) {
      let x = arr[i * 3] + moteSpeeds[i] * gust * dt
      let y = arr[i * 3 + 1] + Math.sin(time * 1.1 + i * 0.7) * 0.45 * dt
      let z = arr[i * 3 + 2] - moteSpeeds[i] * 0.22 * gust * dt
      if (x > 68) x = -68
      if (z < -55) z = 55
      if (y < 0.2) y = 18
      if (y > 21) y = 0.5
      arr[i * 3] = x
      arr[i * 3 + 1] = y
      arr[i * 3 + 2] = z
    }
    pos.needsUpdate = true
  }

  return {
    group,
    update,
    dispose: () => {
      streakTex.dispose()
      streakGeo.dispose()
      streakMat.dispose()
      moteGeo.dispose()
      moteMat.dispose()
    },
  }
}

// =========================================================================
// EARTH SUN DISC, ATMOSPHERIC CORONA & SOFT VOLUMETRIC GOD-RAYS
// =========================================================================

export function createEarthSunAndRays(): {
  group: THREE.Group
  sunPosition: THREE.Vector3
  update: (time: number) => void
  dispose: () => void
} {
  const group = new THREE.Group()
  // Visible in the upper-right sky over the valley mountains from the launchpad camera
  const sunPosition = new THREE.Vector3(105, 76, -210)

  // Sharper, brighter compact solar disc & smooth corona gradient
  const sunCanvas = document.createElement('canvas')
  sunCanvas.width = 256
  sunCanvas.height = 256
  const ctx = sunCanvas.getContext('2d')!
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 126)
  grad.addColorStop(0.0, 'rgba(255, 255, 248, 1.0)')
  grad.addColorStop(0.08, 'rgba(255, 248, 215, 0.98)')
  grad.addColorStop(0.16, 'rgba(255, 224, 152, 0.62)')
  grad.addColorStop(0.36, 'rgba(255, 208, 130, 0.16)')
  grad.addColorStop(1.0, 'rgba(255, 198, 118, 0.0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const sunTex = new THREE.CanvasTexture(sunCanvas)

  const sunSpriteMat = new THREE.SpriteMaterial({
    map: sunTex,
    color: 0xfff8df,
    transparent: true,
    opacity: 1.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  })
  const sunSprite = new THREE.Sprite(sunSpriteMat)
  sunSprite.position.copy(sunPosition)
  sunSprite.scale.set(34, 34, 1)
  group.add(sunSprite)

  // Soft warm atmospheric corona halo behind the smaller sun
  const haloMat = new THREE.SpriteMaterial({
    map: sunTex,
    color: 0xffd891,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  })
  const haloSprite = new THREE.Sprite(haloMat)
  haloSprite.position.copy(sunPosition)
  haloSprite.scale.set(108, 108, 1)
  group.add(haloSprite)

  const update = (time: number) => {
    haloMat.opacity = 0.33 + Math.sin(time * 0.45) * 0.04
  }

  return {
    group,
    sunPosition,
    update,
    dispose: () => {
      sunTex.dispose()
      sunSpriteMat.dispose()
      haloMat.dispose()
    },
  }
}
