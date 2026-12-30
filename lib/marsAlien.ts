import * as THREE from 'three'
import { fbm3, hash3 } from '@/lib/mars3d'

// =========================================================================
// REALISTIC RIGGED ALIEN CREATURE (SkinnedMesh + Full Bone Armature + PBR)
// =========================================================================
// Authored facing +Z, feet grounded at y = 0, total height ~2.58 local units
// (scaled 2.25x in scene to match existing boulder occlusion exactly).

export interface AlienSharedResources {
  skinMat: THREE.MeshPhysicalMaterial
  darkSkinMat: THREE.MeshPhysicalMaterial
  eyeCoreMat: THREE.MeshStandardMaterial
  eyeCorneaMat: THREE.MeshPhysicalMaterial
  clawMat: THREE.MeshStandardMaterial
  skinMap: THREE.CanvasTexture
  skinBump: THREE.CanvasTexture
  skinRough: THREE.CanvasTexture
  eyeMap: THREE.CanvasTexture
  geometries: THREE.BufferGeometry[]
  dispose: () => void
}

export interface AlienRig {
  group: THREE.Group
  skeleton: THREE.Skeleton
  skinnedMeshes: THREE.SkinnedMesh[]
  bones: {
    root: THREE.Bone
    pelvis: THREE.Bone
    spineLower: THREE.Bone
    spineUpper: THREE.Bone
    chest: THREE.Bone
    neckBase: THREE.Bone
    neckMid: THREE.Bone
    head: THREE.Bone
    jaw: THREE.Bone
    leftEye: THREE.Bone
    rightEye: THREE.Bone
    leftLidUpper: THREE.Bone
    leftLidLower: THREE.Bone
    rightLidUpper: THREE.Bone
    rightLidLower: THREE.Bone
    leftShoulder: THREE.Bone
    leftUpperArm: THREE.Bone
    leftForearm: THREE.Bone
    leftHand: THREE.Bone
    rightShoulder: THREE.Bone
    rightUpperArm: THREE.Bone
    rightForearm: THREE.Bone
    rightHand: THREE.Bone
    leftThigh: THREE.Bone
    leftShin: THREE.Bone
    leftFoot: THREE.Bone
    rightThigh: THREE.Bone
    rightShin: THREE.Bone
    rightFoot: THREE.Bone
  }
  fingerBones: {
    left: THREE.Bone[]
    right: THREE.Bone[]
  }
  // Idle animation state (no per-frame allocations)
  blinkTimer: number
  nextBlinkAt: number
  blinkAmount: number
  doubleBlinkQueued: boolean
  eyeTargetX: number
  eyeTargetY: number
  eyeCurX: number
  eyeCurY: number
  eyeSaccadeTimer: number
  breathPhase: number
  idlePhase: number
  // Smooth blend between peek posture and crawl posture (0 = peek, 1 = crawl)
  crawlBlend: number
}

// =========================================================================
// PROCEDURAL PBR TEXTURES (Generated once & shared across all 3 aliens)
// =========================================================================

function createAlienSkinMaps() {
  const size = 512

  const albedoCanvas = document.createElement('canvas')
  albedoCanvas.width = size
  albedoCanvas.height = size
  const albedoCtx = albedoCanvas.getContext('2d')!
  const albedoImg = albedoCtx.createImageData(size, size)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bumpCtx = bumpCanvas.getContext('2d')!
  const bumpImg = bumpCtx.createImageData(size, size)

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = size
  roughCanvas.height = size
  const roughCtx = roughCanvas.getContext('2d')!
  const roughImg = roughCtx.createImageData(size, size)

  const aData = albedoImg.data
  const bData = bumpImg.data
  const rData = roughImg.data

  // Seamless tiling using periodic 3D torus/sphere sampling
  for (let py = 0; py < size; py++) {
    const v = py / size
    const phi = v * Math.PI * 2
    const cv = Math.cos(phi)
    const sv = Math.sin(phi)

    for (let px = 0; px < size; px++) {
      const u = px / size
      const theta = u * Math.PI * 2
      const cu = Math.cos(theta)
      const su = Math.sin(theta)

      // Multi-scale organic skin noise
      const macro = fbm3(cu * 1.4 + 2.1, su * 1.4 - 0.8, cv * 1.4 + sv * 0.7, 4)
      const mottle = fbm3(cu * 3.8 + 5.2, sv * 3.8 + 1.1, su * 3.8 + cv * 1.2, 4)
      const pores = fbm3(cu * 12.0 + cv * 3.0, su * 12.0 + sv * 3.0, cv * 9.0, 3)
      const micro = hash3(px * 0.7, py * 0.7, 3.1)

      // Subtle dark vein/crease pattern
      const veinRaw = Math.abs(fbm3(cu * 2.8 - 1.7, su * 2.8 + 2.4, sv * 2.8, 3) - 0.5)
      const vein = Math.max(0, 1 - veinRaw * 16)

      // Realistic muted olive-sage-umber extraterrestrial skin (NOT neon cartoon green!)
      // Subtle organic mottling between olive-slate and warm greyish-ochre
      const pigment = Math.max(0, Math.min(1, macro * 0.65 + mottle * 0.35))
      let r = 64 + pigment * 34 + (mottle - 0.5) * 18
      let g = 88 + pigment * 38 + (mottle - 0.5) * 20
      let b = 62 + pigment * 22 + (mottle - 0.5) * 14

      // Darker mottled spots & subtle subcutaneous veins
      const spotMask = Math.max(0, (mottle - 0.58) * 2.2)
      r -= spotMask * 20 + vein * 14
      g -= spotMask * 22 + vein * 12
      b -= spotMask * 14 + vein * 8

      // Fine dermal micro-variation
      const grain = (pores - 0.5) * 14 + (micro - 0.5) * 5
      r += grain
      g += grain * 1.1
      b += grain * 0.85

      const idx = (py * size + px) * 4
      aData[idx] = Math.max(0, Math.min(255, r))
      aData[idx + 1] = Math.max(0, Math.min(255, g))
      aData[idx + 2] = Math.max(0, Math.min(255, b))
      aData[idx + 3] = 255

      // Bump: organic dermal pores + subtle scale/wrinkle texture + raised ridges
      const bump = Math.max(
        0,
        Math.min(255, 118 + (macro - 0.5) * 45 + (pores - 0.5) * 85 - vein * 34 + (micro - 0.5) * 18)
      )
      bData[idx] = bump
      bData[idx + 1] = bump
      bData[idx + 2] = bump
      bData[idx + 3] = 255

      // Roughness: natural matte skin (0.58–0.86) — never plastic or shiny
      const rough = Math.max(
        142,
        Math.min(228, 186 + (pores - 0.5) * 34 - spotMask * 22 + (mottle - 0.5) * 20)
      )
      rData[idx] = rough
      rData[idx + 1] = rough
      rData[idx + 2] = rough
      rData[idx + 3] = 255
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0)
  bumpCtx.putImageData(bumpImg, 0, 0)
  roughCtx.putImageData(roughImg, 0, 0)

  const skinMap = new THREE.CanvasTexture(albedoCanvas)
  skinMap.colorSpace = THREE.SRGBColorSpace
  skinMap.wrapS = THREE.RepeatWrapping
  skinMap.wrapT = THREE.RepeatWrapping
  skinMap.anisotropy = 4

  const skinBump = new THREE.CanvasTexture(bumpCanvas)
  skinBump.wrapS = THREE.RepeatWrapping
  skinBump.wrapT = THREE.RepeatWrapping
  skinBump.anisotropy = 4

  const skinRough = new THREE.CanvasTexture(roughCanvas)
  skinRough.wrapS = THREE.RepeatWrapping
  skinRough.wrapT = THREE.RepeatWrapping
  skinRough.anisotropy = 4

  return { skinMap, skinBump, skinRough }
}

function createAlienEyeTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const cx = size / 2
  const cy = size / 2

  // Deep obsidian sclera-edge
  ctx.fillStyle = '#050708'
  ctx.fillRect(0, 0, size, size)

  // Subtle dark-slate outer eye sheen
  const outerGrad = ctx.createRadialGradient(cx, cy, size * 0.08, cx, cy, size * 0.49)
  outerGrad.addColorStop(0, '#020304')
  outerGrad.addColorStop(0.32, '#070c0d')
  outerGrad.addColorStop(0.58, '#172926') // subtle deep teal-emerald outer iris tint
  outerGrad.addColorStop(0.76, '#0b1413')
  outerGrad.addColorStop(1, '#040607')
  ctx.fillStyle = outerGrad
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2)
  ctx.fill()

  // Delicate radial iris fibers (visible on close inspection & catches light)
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2
    const innerR = size * (0.16 + (i % 3) * 0.015)
    const outerR = size * (0.36 + (hash3(i, 1.3, 4.7) * 0.08))
    const grad = ctx.createLinearGradient(
      cx + Math.cos(a) * innerR,
      cy + Math.sin(a) * innerR,
      cx + Math.cos(a) * outerR,
      cy + Math.sin(a) * outerR
    )
    grad.addColorStop(0, 'rgba(62, 118, 92, 0)')
    grad.addColorStop(0.5, i % 5 === 0 ? 'rgba(138, 168, 108, 0.32)' : 'rgba(54, 108, 86, 0.22)')
    grad.addColorStop(1, 'rgba(10, 18, 16, 0)')
    ctx.strokeStyle = grad
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR)
    ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR)
    ctx.stroke()
  }

  // Deep glossy vertical-oval alien pupil
  ctx.fillStyle = '#010203'
  ctx.beginPath()
  ctx.ellipse(cx, cy, size * 0.145, size * 0.22, 0, 0, Math.PI * 2)
  ctx.fill()

  // Soft catchlight hint baked faintly to enhance depth even in shadow
  const gl = ctx.createRadialGradient(cx - 26, cy - 30, 1, cx - 26, cy - 30, 22)
  gl.addColorStop(0, 'rgba(225, 240, 245, 0.35)')
  gl.addColorStop(1, 'rgba(225, 240, 245, 0)')
  ctx.fillStyle = gl
  ctx.beginPath()
  ctx.arc(cx - 26, cy - 30, 22, 0, Math.PI * 2)
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createAlienSharedResources(): AlienSharedResources {
  const { skinMap, skinBump, skinRough } = createAlienSkinMaps()
  const eyeMap = createAlienEyeTexture()

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe2d4,
    map: skinMap,
    bumpMap: skinBump,
    bumpScale: 0.022,
    roughnessMap: skinRough,
    roughness: 0.78,
    metalness: 0.02,
    sheen: 0.28,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0x88997e),
  })

  const darkSkinMat = new THREE.MeshPhysicalMaterial({
    color: 0x86917e,
    map: skinMap,
    bumpMap: skinBump,
    bumpScale: 0.026,
    roughnessMap: skinRough,
    roughness: 0.82,
    metalness: 0.03,
    sheen: 0.18,
    sheenRoughness: 0.8,
    sheenColor: new THREE.Color(0x63735b),
  })

  const clawMat = new THREE.MeshStandardMaterial({
    color: 0x262923,
    roughness: 0.42,
    metalness: 0.12,
  })

  const eyeCoreMat = new THREE.MeshStandardMaterial({
    map: eyeMap,
    roughness: 0.22,
    metalness: 0.08,
  })

  const eyeCorneaMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1212,
    transparent: true,
    opacity: 0.34,
    roughness: 0.02,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    depthWrite: false,
  })

  const geometries: THREE.BufferGeometry[] = []

  const dispose = () => {
    geometries.forEach((g) => g.dispose())
    skinMat.dispose()
    darkSkinMat.dispose()
    clawMat.dispose()
    eyeCoreMat.dispose()
    eyeCorneaMat.dispose()
    skinMap.dispose()
    skinBump.dispose()
    skinRough.dispose()
    eyeMap.dispose()
  }

  return {
    skinMat,
    darkSkinMat,
    eyeCoreMat,
    eyeCorneaMat,
    clawMat,
    skinMap,
    skinBump,
    skinRough,
    eyeMap,
    geometries,
    dispose,
  }
}

// =========================================================================
// SKINNED MESH LOFT BUILDER (Smooth Organic Anatomy + Blended Bone Weights)
// =========================================================================

interface LoftRing {
  center: [number, number, number]
  rx: number
  rz: number
  /** Optional angular modulation for sculpting brow/spine/jaw/muscle ridges */
  deform?: (angle: number, x: number, y: number, z: number) => [number, number, number]
  /** 4-bone skinning weights: [boneIdx, weight] pairs */
  weights: Array<[number, number]>
  /** Optional UV v override */
  v?: number
}

function buildSkinnedLoft(
  rings: LoftRing[],
  radialSegs: number,
  capStart = true,
  capEnd = true
): THREE.BufferGeometry {
  const positions: number[] = []
  const uvs: number[] = []
  const skinIndices: number[] = []
  const skinWeights: number[] = []
  const indices: number[] = []

  const pushWeight = (wList: Array<[number, number]>) => {
    let total = 0
    const padded: Array<[number, number]> = []
    for (let i = 0; i < 4; i++) {
      if (i < wList.length && wList[i][1] > 0) {
        padded.push(wList[i])
        total += wList[i][1]
      } else {
        padded.push([0, 0])
      }
    }
    const inv = total > 0 ? 1 / total : 1
    for (let i = 0; i < 4; i++) {
      skinIndices.push(padded[i][0])
      skinWeights.push(padded[i][1] * inv)
    }
  }

  const ringCount = rings.length
  const stride = radialSegs + 1

  for (let ri = 0; ri < ringCount; ri++) {
    const ring = rings[ri]
    const vCoord = ring.v !== undefined ? ring.v : ri / Math.max(1, ringCount - 1)
    for (let si = 0; si <= radialSegs; si++) {
      const u = si / radialSegs
      const angle = u * Math.PI * 2
      let dx = Math.sin(angle) * ring.rx
      let dy = 0
      let dz = Math.cos(angle) * ring.rz
      if (ring.deform) {
        const d = ring.deform(angle, dx, dy, dz)
        dx = d[0]
        dy = d[1]
        dz = d[2]
      }
      positions.push(ring.center[0] + dx, ring.center[1] + dy, ring.center[2] + dz)
      uvs.push(u * 2, vCoord * 2)
      pushWeight(ring.weights)
    }
  }

  for (let ri = 0; ri < ringCount - 1; ri++) {
    const r0 = ri * stride
    const r1 = (ri + 1) * stride
    for (let si = 0; si < radialSegs; si++) {
      const a = r0 + si
      const b = r0 + si + 1
      const c = r1 + si
      const d = r1 + si + 1
      indices.push(a, b, c)
      indices.push(b, d, c)
    }
  }

  if (capStart) {
    const first = rings[0]
    const cIdx = positions.length / 3
    positions.push(first.center[0], first.center[1], first.center[2])
    uvs.push(0.5, 0)
    pushWeight(first.weights)
    for (let si = 0; si < radialSegs; si++) {
      indices.push(cIdx, si + 1, si)
    }
  }

  if (capEnd) {
    const last = rings[ringCount - 1]
    const base = (ringCount - 1) * stride
    const cIdx = positions.length / 3
    positions.push(last.center[0], last.center[1], last.center[2])
    uvs.push(0.5, 2)
    pushWeight(last.weights)
    for (let si = 0; si < radialSegs; si++) {
      indices.push(cIdx, base + si, base + si + 1)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4))
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// =========================================================================
// BUILD ONE COMPLETE RIGGED ALIEN
// =========================================================================

export function createAlienRig(shared: AlienSharedResources, seedOffset = 0): AlienRig {
  const group = new THREE.Group()

  // ── 1. BONE ARMATURE (World-space rest pose with feet grounded at y = 0) ──
  const boneList: THREE.Bone[] = []
  const registerBone = (name: string, parent: THREE.Object3D | null, x: number, y: number, z: number) => {
    const b = new THREE.Bone()
    b.name = name
    b.position.set(x, y, z)
    if (parent) parent.add(b)
    const idx = boneList.length
    boneList.push(b)
    return { bone: b, idx }
  }

  const root = registerBone('root', group, 0, 0, 0)
  const pelvis = registerBone('pelvis', root.bone, 0, 1.06, 0)
  const spineLower = registerBone('spineLower', pelvis.bone, 0, 0.19, 0.01)
  const spineUpper = registerBone('spineUpper', spineLower.bone, 0, 0.24, 0.02)
  const chest = registerBone('chest', spineUpper.bone, 0, 0.22, 0.01)
  const neckBase = registerBone('neckBase', chest.bone, 0, 0.17, 0.02)
  const neckMid = registerBone('neckMid', neckBase.bone, 0, 0.11, 0.02)
  const head = registerBone('head', neckMid.bone, 0, 0.12, 0.02)
  const jaw = registerBone('jaw', head.bone, 0, -0.05, 0.08)

  // Eyes & Blinking Eyelids
  const leftEye = registerBone('leftEye', head.bone, -0.095, 0.06, 0.165)
  const rightEye = registerBone('rightEye', head.bone, 0.095, 0.06, 0.165)
  const leftLidUpper = registerBone('leftLidUpper', head.bone, -0.095, 0.06, 0.165)
  const leftLidLower = registerBone('leftLidLower', head.bone, -0.095, 0.06, 0.165)
  const rightLidUpper = registerBone('rightLidUpper', head.bone, 0.095, 0.06, 0.165)
  const rightLidLower = registerBone('rightLidLower', head.bone, 0.095, 0.06, 0.165)

  // Arms (left = -X, right = +X)
  const leftShoulder = registerBone('leftShoulder', chest.bone, -0.14, 0.11, 0.0)
  const leftUpperArm = registerBone('leftUpperArm', leftShoulder.bone, -0.17, -0.02, -0.01)
  const leftForearm = registerBone('leftForearm', leftUpperArm.bone, -0.03, -0.39, 0.01)
  const leftHand = registerBone('leftHand', leftForearm.bone, -0.01, -0.37, 0.02)

  const rightShoulder = registerBone('rightShoulder', chest.bone, 0.14, 0.11, 0.0)
  const rightUpperArm = registerBone('rightUpperArm', rightShoulder.bone, 0.17, -0.02, -0.01)
  const rightForearm = registerBone('rightForearm', rightUpperArm.bone, 0.03, -0.39, 0.01)
  const rightHand = registerBone('rightHand', rightForearm.bone, 0.01, -0.37, 0.02)

  // Legs (left = -X, right = +X, reaching exactly to y = 0 in rest pose)
  const leftThigh = registerBone('leftThigh', pelvis.bone, -0.145, -0.04, 0)
  const leftShin = registerBone('leftShin', leftThigh.bone, -0.01, -0.49, 0.01)
  const leftFoot = registerBone('leftFoot', leftShin.bone, 0, -0.46, -0.01)

  const rightThigh = registerBone('rightThigh', pelvis.bone, 0.145, -0.04, 0)
  const rightShin = registerBone('rightShin', rightThigh.bone, 0.01, -0.49, 0.01)
  const rightFoot = registerBone('rightFoot', rightShin.bone, 0, -0.46, -0.01)

  // Compute rest world positions for lofting geometry cleanly around the skeleton
  group.updateMatrixWorld(true)

  const skeleton = new THREE.Skeleton(boneList)

  // ── 2. SEAMLESS SKINNED TORSO + NECK + SCULPTED ALIEN HEAD ──
  const torsoRings: LoftRing[] = [
    // Pelvis base / groin
    { center: [0, 0.90, -0.01], rx: 0.12, rz: 0.10, weights: [[pelvis.idx, 1.0]] },
    { center: [0, 0.98, 0.0], rx: 0.21, rz: 0.15, weights: [[pelvis.idx, 0.95], [spineLower.idx, 0.05]] },
    { center: [0, 1.07, 0.0], rx: 0.24, rz: 0.17, weights: [[pelvis.idx, 0.80], [spineLower.idx, 0.20]] },
    // Narrow organic waist / abdomen
    {
      center: [0, 1.19, 0.01],
      rx: 0.19,
      rz: 0.145,
      deform: (a, x, y, z) => {
        // Subtle rib/oblique crease & spinal groove
        const back = z < 0 ? Math.abs(z) / 0.145 : 0
        const groove = back * Math.exp(-Math.pow(x / 0.05, 2)) * 0.018
        return [x, y, z + groove]
      },
      weights: [[pelvis.idx, 0.25], [spineLower.idx, 0.70], [spineUpper.idx, 0.05]],
    },
    // Lower ribcage
    {
      center: [0, 1.35, 0.02],
      rx: 0.235,
      rz: 0.175,
      deform: (a, x, y, z) => {
        const back = z < 0 ? Math.exp(-Math.pow(x / 0.045, 2)) * 0.025 : 0
        const chestFull = z > 0 ? Math.pow(z / 0.175, 1.5) * 0.022 : 0
        return [x, y, z - back + chestFull]
      },
      weights: [[spineLower.idx, 0.30], [spineUpper.idx, 0.65], [chest.idx, 0.05]],
    },
    // Broad upper ribcage / pectoral / scapulae
    {
      center: [0, 1.54, 0.03],
      rx: 0.285,
      rz: 0.195,
      deform: (a, x, y, z) => {
        const spineRidge = z < 0 ? Math.exp(-Math.pow(x / 0.04, 2)) * 0.032 : 0
        const pec = z > 0 ? Math.sin(Math.abs(x) * 8.0) * 0.015 : 0
        return [x, y, z - spineRidge + pec]
      },
      weights: [[spineUpper.idx, 0.25], [chest.idx, 0.75]],
    },
    // Clavicle & trapezius taper
    {
      center: [0, 1.69, 0.02],
      rx: 0.255,
      rz: 0.165,
      deform: (a, x, y, z) => {
        const neckLine = Math.exp(-Math.pow(x / 0.12, 2)) * 0.025
        return [x, y + neckLine, z]
      },
      weights: [[chest.idx, 0.65], [neckBase.idx, 0.35]],
    },
    // Shoulder collar into neck base
    { center: [0, 1.79, 0.02], rx: 0.115, rz: 0.112, weights: [[chest.idx, 0.22], [neckBase.idx, 0.72], [neckMid.idx, 0.06]] },
    // Slender sinewy neck
    {
      center: [0, 1.90, 0.045],
      rx: 0.088,
      rz: 0.095,
      deform: (a, x, y, z) => {
        // Sternocleidomastoid tendons on front of neck
        const tendon = z > 0 ? Math.sin(Math.abs(x) * 28) * 0.008 : 0
        return [x, y, z + tendon]
      },
      weights: [[neckBase.idx, 0.20], [neckMid.idx, 0.70], [head.idx, 0.10]],
    },
    { center: [0, 2.00, 0.065], rx: 0.092, rz: 0.102, weights: [[neckMid.idx, 0.40], [head.idx, 0.60]] },
    // Chin / Jawline
    {
      center: [0, 2.04, 0.12],
      rx: 0.082,
      rz: 0.115,
      deform: (a, x, y, z) => {
        const chin = z > 0 ? 0.045 * Math.pow(z / 0.115, 2) : 0
        return [x * 0.9, y - chin * 0.35, z + chin]
      },
      weights: [[jaw.idx, 0.65], [head.idx, 0.35]],
    },
    // Lower face / mouth / cheek hollows
    {
      center: [0, 2.11, 0.095],
      rx: 0.132,
      rz: 0.175,
      deform: (a, x, y, z) => {
        // Narrow snout/muzzle contour toward front
        const front = z > 0 ? z / 0.175 : 0
        const pinch = 1 - front * 0.22
        return [x * pinch, y, z + front * 0.025]
      },
      weights: [[head.idx, 0.78], [jaw.idx, 0.22]],
    },
    // High sculpted cheekbones & eye sockets
    {
      center: [0, 2.18, 0.075],
      rx: 0.168,
      rz: 0.195,
      deform: (a, x, y, z) => {
        // Recessed orbital sockets flanking nose bridge
        let rzMod = z
        if (z > 0.06) {
          const eyeDistL = Math.abs(x + 0.095)
          const eyeDistR = Math.abs(x - 0.095)
          const socket = Math.exp(-Math.pow(Math.min(eyeDistL, eyeDistR) / 0.062, 2))
          const noseBridge = Math.exp(-Math.pow(x / 0.028, 2)) * 0.028
          rzMod = z - socket * 0.045 + noseBridge
        }
        return [x, y, rzMod]
      },
      weights: [[head.idx, 1.0]],
    },
    // Prominent brow ridge
    {
      center: [0, 2.265, 0.06],
      rx: 0.192,
      rz: 0.215,
      deform: (a, x, y, z) => {
        const brow = z > 0.05 ? Math.exp(-Math.pow((Math.abs(x) - 0.085) / 0.065, 2)) * 0.026 : 0
        const occiput = z < -0.05 ? Math.abs(z) * 0.25 : 0
        return [x, y + brow * 0.15, z + brow - occiput]
      },
      weights: [[head.idx, 1.0]],
    },
    // Broad elongated alien cranium
    {
      center: [0, 2.38, 0.00],
      rx: 0.205,
      rz: 0.245,
      deform: (a, x, y, z) => {
        // Elongated swept-back sci-fi cranium
        const backSweep = z < 0 ? Math.abs(z) * 0.38 : 0
        return [x, y + backSweep * 0.12, z - backSweep]
      },
      weights: [[head.idx, 1.0]],
    },
    // Upper cranial dome
    {
      center: [0, 2.49, -0.065],
      rx: 0.155,
      rz: 0.198,
      deform: (a, x, y, z) => {
        const ridge = Math.exp(-Math.pow(x / 0.05, 2)) * 0.015
        return [x, y + ridge, z - (z < 0 ? Math.abs(z) * 0.18 : 0)]
      },
      weights: [[head.idx, 1.0]],
    },
    // Crown apex
    { center: [0, 2.57, -0.105], rx: 0.068, rz: 0.095, weights: [[head.idx, 1.0]] },
  ]

  const torsoGeo = buildSkinnedLoft(torsoRings, 18, true, true)
  shared.geometries.push(torsoGeo)
  const torsoMesh = new THREE.SkinnedMesh(torsoGeo, shared.skinMat)
  torsoMesh.frustumCulled = false
  torsoMesh.bind(skeleton)
  group.add(torsoMesh)

  // ── 3. DORSAL SPINE OSTEODERM RIDGE (Subtle organic silhouette detail) ──
  const ridgeGeo = new THREE.CapsuleGeometry(0.022, 0.055, 3, 6)
  shared.geometries.push(ridgeGeo)
  const ridgeSpecs: Array<{ parent: THREE.Bone; y: number; z: number; sx: number; sy: number; sz: number }> = [
    { parent: spineLower.bone, y: 0.05, z: -0.155, sx: 0.9, sy: 1.0, sz: 1.2 },
    { parent: spineLower.bone, y: 0.16, z: -0.165, sx: 0.95, sy: 1.05, sz: 1.3 },
    { parent: spineUpper.bone, y: 0.08, z: -0.185, sx: 1.0, sy: 1.15, sz: 1.45 },
    { parent: spineUpper.bone, y: 0.18, z: -0.195, sx: 1.0, sy: 1.1, sz: 1.4 },
    { parent: chest.bone, y: 0.08, z: -0.18, sx: 0.92, sy: 0.95, sz: 1.3 },
    { parent: neckBase.bone, y: 0.05, z: -0.105, sx: 0.72, sy: 0.78, sz: 1.1 },
    { parent: neckMid.bone, y: 0.05, z: -0.095, sx: 0.6, sy: 0.65, sz: 0.95 },
  ]
  ridgeSpecs.forEach((rs) => {
    const m = new THREE.Mesh(ridgeGeo, shared.darkSkinMat)
    m.position.set(0, rs.y, rs.z)
    m.scale.set(rs.sx, rs.sy, rs.sz)
    m.rotation.x = 0.25
    rs.parent.add(m)
  })

  // ── 4. SKINNED ARMS (Seamless shoulder -> deltoid -> bicep -> elbow -> forearm -> wrist -> palm) ──
  const buildSkinnedArm = (side: -1 | 1, shIdx: number, uaIdx: number, faIdx: number, hIdx: number) => {
    const sx = side
    const armRings: LoftRing[] = [
      // Inside clavicle/chest anchor so shoulder never reveals a gap
      { center: [sx * 0.22, 1.63, 0.01], rx: 0.095, rz: 0.098, weights: [[chest.idx, 0.65], [shIdx, 0.35]] },
      // Deltoid cap
      { center: [sx * 0.31, 1.60, 0.0], rx: 0.105, rz: 0.102, weights: [[shIdx, 0.45], [uaIdx, 0.55]] },
      // Upper bicep/tricep
      { center: [sx * 0.32, 1.48, 0.0], rx: 0.078, rz: 0.082, weights: [[uaIdx, 0.95], [shIdx, 0.05]] },
      // Lower bicep tapering into elbow
      { center: [sx * 0.33, 1.33, 0.01], rx: 0.068, rz: 0.072, weights: [[uaIdx, 0.78], [faIdx, 0.22]] },
      // Elbow joint
      { center: [sx * 0.34, 1.21, 0.0], rx: 0.064, rz: 0.068, weights: [[uaIdx, 0.45], [faIdx, 0.55]] },
      // Upper forearm muscle belly
      { center: [sx * 0.345, 1.11, 0.01], rx: 0.067, rz: 0.065, weights: [[faIdx, 0.90], [uaIdx, 0.10]] },
      // Mid forearm taper
      { center: [sx * 0.35, 0.97, 0.02], rx: 0.053, rz: 0.050, weights: [[faIdx, 0.95], [hIdx, 0.05]] },
      // Wrist
      { center: [sx * 0.35, 0.85, 0.03], rx: 0.044, rz: 0.036, weights: [[faIdx, 0.40], [hIdx, 0.60]] },
      // Hand palm
      { center: [sx * 0.355, 0.76, 0.045], rx: 0.056, rz: 0.028, weights: [[hIdx, 1.0]] },
      // Knuckle ridge
      { center: [sx * 0.355, 0.71, 0.05], rx: 0.052, rz: 0.022, weights: [[hIdx, 1.0]] },
    ]
    const geo = buildSkinnedLoft(armRings, 12, true, true)
    shared.geometries.push(geo)
    const mesh = new THREE.SkinnedMesh(geo, shared.skinMat)
    mesh.frustumCulled = false
    mesh.bind(skeleton)
    group.add(mesh)
  }

  buildSkinnedArm(-1, leftShoulder.idx, leftUpperArm.idx, leftForearm.idx, leftHand.idx)
  buildSkinnedArm(1, rightShoulder.idx, rightUpperArm.idx, rightForearm.idx, rightHand.idx)

  // ── 5. ARTICULATED DETAILED HANDS & FINGERS (4 slender fingers + thumb per hand) ──
  const fingerSegGeo = new THREE.CapsuleGeometry(0.011, 0.058, 3, 6)
  const tipGeo = new THREE.ConeGeometry(0.010, 0.032, 5)
  shared.geometries.push(fingerSegGeo, tipGeo)

  const buildHandFingers = (side: -1 | 1, handBone: THREE.Bone): THREE.Bone[] => {
    const fBones: THREE.Bone[] = []
    // 4 long slender extraterrestrial fingers
    const specs = [
      { x: -0.036 * side, y: -0.13, z: 0.02, len: 1.02, rz: -0.18 * side }, // index
      { x: -0.012 * side, y: -0.14, z: 0.025, len: 1.18, rz: -0.05 * side }, // middle
      { x: 0.013 * side, y: -0.135, z: 0.022, len: 1.10, rz: 0.07 * side }, // ring
      { x: 0.036 * side, y: -0.125, z: 0.015, len: 0.88, rz: 0.20 * side }, // pinky
    ]
    specs.forEach((sp) => {
      const base = new THREE.Bone()
      base.position.set(sp.x, sp.y, sp.z)
      base.rotation.set(0.18, 0, sp.rz)
      handBone.add(base)

      const ph1 = new THREE.Mesh(fingerSegGeo, shared.darkSkinMat)
      ph1.position.y = -0.032 * sp.len
      ph1.scale.set(0.95, sp.len, 0.95)
      base.add(ph1)

      const mid = new THREE.Bone()
      mid.position.set(0, -0.068 * sp.len, 0.005)
      mid.rotation.x = 0.28
      base.add(mid)

      const ph2 = new THREE.Mesh(fingerSegGeo, shared.darkSkinMat)
      ph2.position.y = -0.028 * sp.len
      ph2.scale.set(0.76, sp.len * 0.82, 0.76)
      mid.add(ph2)

      const claw = new THREE.Mesh(tipGeo, shared.clawMat)
      claw.position.y = -0.062 * sp.len
      claw.rotation.x = Math.PI
      mid.add(claw)

      fBones.push(base)
    })

    // Opposable thumb
    const thumb = new THREE.Bone()
    thumb.position.set(-0.048 * side, -0.075, 0.032)
    thumb.rotation.set(0.35, 0.3 * side, -0.58 * side)
    handBone.add(thumb)
    const tPh = new THREE.Mesh(fingerSegGeo, shared.darkSkinMat)
    tPh.position.y = -0.032
    tPh.scale.set(1.05, 0.88, 1.05)
    thumb.add(tPh)
    const tClaw = new THREE.Mesh(tipGeo, shared.clawMat)
    tClaw.position.y = -0.068
    tClaw.rotation.x = Math.PI
    thumb.add(tClaw)
    fBones.push(thumb)

    return fBones
  }

  const leftFingers = buildHandFingers(-1, leftHand.bone)
  const rightFingers = buildHandFingers(1, rightHand.bone)

  // ── 6. SKINNED LEGS (Seamless hip -> thigh -> knee -> calf -> ankle -> heel/foot) ──
  const buildSkinnedLeg = (side: -1 | 1, thIdx: number, shIdx: number, ftIdx: number) => {
    const sx = side
    const legRings: LoftRing[] = [
      // Hip socket inside pelvis
      { center: [sx * 0.145, 1.04, 0.0], rx: 0.112, rz: 0.125, weights: [[pelvis.idx, 0.60], [thIdx, 0.40]] },
      // Upper thigh / quad & glute
      { center: [sx * 0.155, 0.90, 0.01], rx: 0.105, rz: 0.115, weights: [[thIdx, 0.95], [pelvis.idx, 0.05]] },
      // Mid thigh
      { center: [sx * 0.155, 0.72, 0.015], rx: 0.088, rz: 0.095, weights: [[thIdx, 1.0]] },
      // Lower thigh tapering toward knee
      { center: [sx * 0.155, 0.59, 0.018], rx: 0.072, rz: 0.078, weights: [[thIdx, 0.75], [shIdx, 0.25]] },
      // Knee joint
      { center: [sx * 0.155, 0.53, 0.025], rx: 0.068, rz: 0.074, weights: [[thIdx, 0.45], [shIdx, 0.55]] },
      // Gastrocnemius calf belly
      { center: [sx * 0.155, 0.41, -0.008], rx: 0.072, rz: 0.078, weights: [[shIdx, 0.95], [thIdx, 0.05]] },
      // Lower shin taper
      { center: [sx * 0.155, 0.23, -0.004], rx: 0.054, rz: 0.056, weights: [[shIdx, 0.92], [ftIdx, 0.08]] },
      // Ankle
      { center: [sx * 0.155, 0.09, -0.01], rx: 0.048, rz: 0.052, weights: [[shIdx, 0.35], [ftIdx, 0.65]] },
      // Foot base / heel pad grounded at y = 0
      { center: [sx * 0.155, 0.025, 0.045], rx: 0.065, rz: 0.135, weights: [[ftIdx, 1.0]] },
    ]
    const geo = buildSkinnedLoft(legRings, 12, true, true)
    shared.geometries.push(geo)
    const mesh = new THREE.SkinnedMesh(geo, shared.skinMat)
    mesh.frustumCulled = false
    mesh.bind(skeleton)
    group.add(mesh)
  }

  buildSkinnedLeg(-1, leftThigh.idx, leftShin.idx, leftFoot.idx)
  buildSkinnedLeg(1, rightThigh.idx, rightShin.idx, rightFoot.idx)

  // Detailed grounded toes on each foot
  const toeGeo = new THREE.CapsuleGeometry(0.018, 0.075, 3, 6)
  shared.geometries.push(toeGeo)
  const buildFootToes = (footBone: THREE.Bone) => {
    const offsets = [
      { x: -0.038, z: 0.135, ry: -0.18, s: 0.92 },
      { x: 0.0, z: 0.155, ry: 0.0, s: 1.08 },
      { x: 0.038, z: 0.135, ry: 0.18, s: 0.92 },
    ]
    offsets.forEach((o) => {
      const toe = new THREE.Mesh(toeGeo, shared.darkSkinMat)
      toe.position.set(o.x, -0.052, o.z)
      toe.rotation.set(Math.PI * 0.48, o.ry, 0)
      toe.scale.setScalar(o.s)
      footBone.add(toe)

      const claw = new THREE.Mesh(tipGeo, shared.clawMat)
      claw.position.set(o.x + Math.sin(o.ry) * 0.055, -0.055, o.z + Math.cos(o.ry) * 0.055)
      claw.rotation.set(Math.PI * 0.52, o.ry, 0)
      claw.scale.set(1.25, 1.15, 1.25)
      footBone.add(claw)
    })
  }
  buildFootToes(leftFoot.bone)
  buildFootToes(rightFoot.bone)

  // ── 7. EXPRESSIVE ALMOND EYES (Iris Core + Glossy Cornea Dome) + BLINKING EYELIDS ──
  const eyeCoreGeo = new THREE.SphereGeometry(0.068, 16, 12)
  const eyeCorneaGeo = new THREE.SphereGeometry(0.0725, 16, 12)
  // Upper & lower hemispherical eyelid shells slightly larger than cornea
  const lidUpperGeo = new THREE.SphereGeometry(0.076, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52)
  const lidLowerGeo = new THREE.SphereGeometry(0.0755, 14, 8, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52)
  shared.geometries.push(eyeCoreGeo, eyeCorneaGeo, lidUpperGeo, lidLowerGeo)

  const buildEye = (
    side: -1 | 1,
    eyeBone: THREE.Bone,
    lidUBone: THREE.Bone,
    lidLBone: THREE.Bone
  ) => {
    // Orient eye bone forward along +Z with organic almond cant
    eyeBone.rotation.set(0, side * 0.22, side * -0.22)

    const core = new THREE.Mesh(eyeCoreGeo, shared.eyeCoreMat)
    core.scale.set(0.84, 1.18, 0.72)
    // Rotate sphere UV so iris texture points straight toward +Z
    core.rotation.y = -Math.PI * 0.5
    eyeBone.add(core)

    const cornea = new THREE.Mesh(eyeCorneaGeo, shared.eyeCorneaMat)
    cornea.scale.set(0.85, 1.2, 0.75)
    eyeBone.add(cornea)

    // Upper eyelid
    lidUBone.rotation.set(-0.92, side * 0.22, side * -0.22)
    const lidU = new THREE.Mesh(lidUpperGeo, shared.skinMat)
    lidU.scale.set(0.88, 1.22, 0.80)
    lidUBone.add(lidU)

    // Lower eyelid
    lidLBone.rotation.set(0.86, side * 0.22, side * -0.22)
    const lidL = new THREE.Mesh(lidLowerGeo, shared.skinMat)
    lidL.scale.set(0.88, 1.22, 0.80)
    lidLBone.add(lidL)
  }

  buildEye(-1, leftEye.bone, leftLidUpper.bone, leftLidLower.bone)
  buildEye(1, rightEye.bone, rightLidUpper.bone, rightLidLower.bone)

  return {
    group,
    skeleton,
    skinnedMeshes: [torsoMesh],
    bones: {
      root: root.bone,
      pelvis: pelvis.bone,
      spineLower: spineLower.bone,
      spineUpper: spineUpper.bone,
      chest: chest.bone,
      neckBase: neckBase.bone,
      neckMid: neckMid.bone,
      head: head.bone,
      jaw: jaw.bone,
      leftEye: leftEye.bone,
      rightEye: rightEye.bone,
      leftLidUpper: leftLidUpper.bone,
      leftLidLower: leftLidLower.bone,
      rightLidUpper: rightLidUpper.bone,
      rightLidLower: rightLidLower.bone,
      leftShoulder: leftShoulder.bone,
      leftUpperArm: leftUpperArm.bone,
      leftForearm: leftForearm.bone,
      leftHand: leftHand.bone,
      rightShoulder: rightShoulder.bone,
      rightUpperArm: rightUpperArm.bone,
      rightForearm: rightForearm.bone,
      rightHand: rightHand.bone,
      leftThigh: leftThigh.bone,
      leftShin: leftShin.bone,
      leftFoot: leftFoot.bone,
      rightThigh: rightThigh.bone,
      rightShin: rightShin.bone,
      rightFoot: rightFoot.bone,
    },
    fingerBones: {
      left: leftFingers,
      right: rightFingers,
    },
    blinkTimer: seedOffset * 1.1,
    nextBlinkAt: 2.2 + ((seedOffset * 1.7) % 2.4),
    blinkAmount: 0,
    doubleBlinkQueued: false,
    eyeTargetX: 0,
    eyeTargetY: 0,
    eyeCurX: 0,
    eyeCurY: 0,
    eyeSaccadeTimer: 0.8 + (seedOffset % 1.5),
    breathPhase: seedOffset * 2.1,
    idlePhase: seedOffset * 1.37,
    crawlBlend: 0,
  }
}

// =========================================================================
// NATURAL LIVING ANIMATION UPDATER (Zero per-frame allocations)
// =========================================================================

export function updateAlienLifeAnimation(
  rig: AlienRig,
  delta: number,
  mode: 'peep' | 'crawl',
  peepLean: number,
  peekSide: 1 | -1,
  gaitPhase: number
) {
  const b = rig.bones
  const dt = Math.min(delta, 0.05)

  // Smooth transition between peep/hide crouch and crawl gait
  const targetCrawl = mode === 'crawl' ? 1 : 0
  rig.crawlBlend += (targetCrawl - rig.crawlBlend) * Math.min(1, dt * 6.5)
  const cb = rig.crawlBlend
  const pb = 1 - cb

  // ── Breathing & subtle living idle rhythms ──
  rig.breathPhase += dt * (mode === 'crawl' ? 3.2 : 1.55)
  rig.idlePhase += dt * 0.9
  const breath = Math.sin(rig.breathPhase)
  const slowSway = Math.sin(rig.idlePhase * 0.85)
  const microShift = Math.sin(rig.idlePhase * 1.45 + 1.1)

  // Natural ribcage breathing expansion (always alive, even while hidden behind rocks)
  const chestScale = 1 + breath * (mode === 'crawl' ? 0.032 : 0.022)
  b.chest.scale.set(chestScale, 1 + breath * 0.008, 1 + breath * 0.028)
  b.spineUpper.scale.set(1 + breath * 0.012, 1, 1 + breath * 0.015)

  // ── Natural Eye Blinking (with occasional double-blink) ──
  rig.blinkTimer += dt
  if (rig.blinkTimer >= rig.nextBlinkAt) {
    rig.blinkTimer = 0
    if (rig.doubleBlinkQueued) {
      rig.doubleBlinkQueued = false
      rig.nextBlinkAt = 0.24
    } else {
      rig.doubleBlinkQueued = Math.random() < 0.22
      rig.nextBlinkAt = rig.doubleBlinkQueued ? 0.22 : 2.3 + Math.random() * 3.4
    }
  }
  const blinkDur = 0.16
  if (rig.blinkTimer < blinkDur) {
    const t = rig.blinkTimer / blinkDur
    rig.blinkAmount = Math.sin(t * Math.PI)
  } else {
    rig.blinkAmount = 0
  }

  // Eyelid rotations (open -> closed smoothly around eyeball)
  const lidClose = rig.blinkAmount
  b.leftLidUpper.rotation.x = -0.92 + lidClose * 0.96
  b.rightLidUpper.rotation.x = -0.92 + lidClose * 0.96
  b.leftLidLower.rotation.x = 0.86 - lidClose * 0.56
  b.rightLidLower.rotation.x = 0.86 - lidClose * 0.56

  // ── Eye Saccades & Tracking (cautious observation of the rocket) ──
  rig.eyeSaccadeTimer -= dt
  if (rig.eyeSaccadeTimer <= 0) {
    rig.eyeSaccadeTimer = mode === 'peep' ? 0.75 + Math.random() * 1.4 : 0.9 + Math.random() * 1.3
    // When peeking, glance subtly side-to-side toward the rocket
    rig.eyeTargetX = mode === 'peep' ? -peekSide * 0.14 * peepLean + (Math.random() - 0.5) * 0.24 : (Math.random() - 0.5) * 0.18
    rig.eyeTargetY = (Math.random() - 0.5) * 0.16
  }
  const eyeLerp = Math.min(1, dt * 11)
  rig.eyeCurX += (rig.eyeTargetX - rig.eyeCurX) * eyeLerp
  rig.eyeCurY += (rig.eyeTargetY - rig.eyeCurY) * eyeLerp
  b.leftEye.rotation.y = -0.22 + rig.eyeCurX
  b.rightEye.rotation.y = 0.22 + rig.eyeCurX
  b.leftEye.rotation.x = rig.eyeCurY
  b.rightEye.rotation.x = rig.eyeCurY

  // ── PEEK / HIDE POSE (feet anchored behind boulder, body/spine/head leaning sideways around rock edge) ──
  const leanAmt = peepLean
  // Shift pelvis only slightly toward rock corner while keeping feet anchored behind cover
  const pPelvisY = 0.84 + breath * 0.012 - leanAmt * 0.03
  const pPelvisX = slowSway * 0.025 + peekSide * 0.22 * leanAmt
  const pPelvisRotX = 0.24 + leanAmt * 0.08
  const pPelvisRotY = peekSide * 0.14 * leanAmt + microShift * 0.025
  // Natural lateral lean of pelvis toward the peek side (negative Z tilts +X in Three.js right-handed coords)
  const pPelvisRotZ = -peekSide * 0.14 * leanAmt + slowSway * 0.02

  // Progressive sideways spinal bend so the head arcs out around the rock edge like a real person peeking
  const pSpineLRotX = 0.16 + leanAmt * 0.10 + breath * 0.016
  const pSpineLRotY = peekSide * 0.12 * leanAmt
  const pSpineURotX = 0.14 + breath * 0.018
  const pSpineURotY = peekSide * 0.16 * leanAmt
  const pChestRotX = 0.05 + breath * 0.02
  const pChestRotZ = -peekSide * 0.26 * leanAmt

  // Neck cranes cautiously forward and around the edge while head levels slightly to observe
  const pNeckBaseRotX = -0.16
  const pNeckBaseRotY = peekSide * 0.18 * leanAmt
  const pNeckMidRotX = -0.12 + microShift * 0.025
  const pNeckMidRotY = peekSide * 0.16 * leanAmt
  const pHeadRotX = -0.14 + Math.sin(rig.idlePhase * 0.7) * 0.04
  const pHeadRotY = -peekSide * 0.18 * leanAmt + Math.sin(rig.idlePhase * 0.65) * 0.09
  const pHeadRotZ = peekSide * 0.24 * leanAmt + slowSway * 0.035

  // Inside arm reaches up slightly to brace against the rock; outside arm stays tucked low for balance
  const pLShoulderRotZ = -0.05 + breath * 0.018
  const pRShoulderRotZ = 0.05 - breath * 0.018
  const lIsBrace = peekSide === 1
  const pLUArmRotX = lIsBrace ? -0.78 * leanAmt - 0.28 * (1 - leanAmt) : -0.30
  const pLUArmRotZ = lIsBrace ? -0.22 - 0.14 * leanAmt : -0.24 - breath * 0.015
  const pLForearmRotX = lIsBrace ? -0.95 - 0.35 * leanAmt : -0.82
  const pLHandRotX = lIsBrace ? -0.35 : -0.16
  const pRUArmRotX = !lIsBrace ? -0.78 * leanAmt - 0.28 * (1 - leanAmt) : -0.30
  const pRUArmRotZ = !lIsBrace ? 0.22 + 0.14 * leanAmt : 0.24 + breath * 0.015
  const pRForearmRotX = !lIsBrace ? -0.95 - 0.35 * leanAmt : -0.82
  const pRHandRotX = !lIsBrace ? -0.35 : -0.16

  // Low crouched stance with weight shifted onto the outside/leading leg, feet planted firmly on ground
  const crouchBase = 0.52 + leanAmt * 0.08
  const pLThighRotX = -crouchBase - (peekSide === -1 ? 0.08 * leanAmt : -0.04 * leanAmt) - slowSway * 0.02
  const pLThighRotZ = -0.12 - peekSide * 0.08 * leanAmt
  const pLShinRotX = crouchBase * 1.56
  const pLFootRotX = -crouchBase * 0.62

  const pRThighRotX = -crouchBase - (peekSide === 1 ? 0.08 * leanAmt : -0.04 * leanAmt) + slowSway * 0.02
  const pRThighRotZ = 0.12 - peekSide * 0.08 * leanAmt
  const pRShinRotX = crouchBase * 1.56
  const pRFootRotX = -crouchBase * 0.62

  // ── CROUCHING WALK POSE (stealthy low bipedal sneak between boulders) ──
  const ph = gaitPhase
  const lLegWave = Math.sin(ph)
  const rLegWave = Math.sin(ph + Math.PI)
  const lLift = Math.max(0, Math.cos(ph))
  const rLift = Math.max(0, Math.cos(ph + Math.PI))
  const doubleBounce = Math.abs(Math.sin(ph * 2))

  // Keep pelvis low in a sneaky crouch with subtle weight sway between steps
  const cPelvisY = 0.78 + doubleBounce * 0.06
  const cPelvisX = Math.sin(ph) * 0.045
  const cPelvisRotX = 0.32
  const cPelvisRotY = Math.sin(ph) * 0.13
  const cPelvisRotZ = Math.cos(ph) * 0.055

  // Hunched low sneaking torso counter-twisting smoothly with steps
  const cSpineLRotX = 0.22 + doubleBounce * 0.025
  const cSpineLRotY = -Math.sin(ph) * 0.11
  const cSpineURotX = 0.15
  const cSpineURotY = -Math.sin(ph) * 0.09
  const cChestRotX = 0.04 + breath * 0.02
  const cChestRotZ = -Math.cos(ph) * 0.04

  // Head stabilized looking forward & slightly up toward destination rock
  const cNeckBaseRotX = -0.34 + Math.sin(ph * 2) * 0.03
  const cNeckBaseRotY = Math.sin(ph * 0.5) * 0.08
  const cNeckMidRotX = -0.22
  const cNeckMidRotY = Math.sin(ph * 0.5) * 0.07
  const cHeadRotX = -0.14 + Math.sin(ph * 2) * 0.035
  const cHeadRotY = Math.sin(ph * 0.5) * 0.11
  const cHeadRotZ = Math.cos(ph) * 0.03

  // Arms swing naturally in opposition to legs, elbows bent low for sneaky balance
  const cLShoulderRotZ = -0.05 + rLegWave * 0.03
  const cRShoulderRotZ = 0.05 - lLegWave * 0.03
  const cLUArmRotX = -0.24 + rLegWave * 0.34
  const cLUArmRotZ = -0.24
  const cLForearmRotX = -0.92 - Math.max(0, rLegWave) * 0.26
  const cLHandRotX = -0.22

  const cRUArmRotX = -0.24 + lLegWave * 0.34
  const cRUArmRotZ = 0.24
  const cRForearmRotX = -0.92 - Math.max(0, lLegWave) * 0.26
  const cRHandRotX = -0.22

  // Deep bent-knee crouching stride with feet lifting cleanly & landing flat on y = 0
  const cLThighRotX = -0.66 + lLegWave * 0.42
  const cLThighRotZ = -0.12
  const cLShinRotX = 0.94 + lLift * 0.42
  const cLFootRotX = -0.44 - lLegWave * 0.18 + lLift * 0.24

  const cRThighRotX = -0.66 + rLegWave * 0.42
  const cRThighRotZ = 0.12
  const cRShinRotX = 0.94 + rLift * 0.42
  const cRFootRotX = -0.44 - rLegWave * 0.18 + rLift * 0.24

  // ── BLEND PEEK ↔ CRAWL SMOOTHLY ──
  b.pelvis.position.set(
    pPelvisX * pb + cPelvisX * cb,
    pPelvisY * pb + cPelvisY * cb,
    0
  )
  b.pelvis.rotation.set(
    pPelvisRotX * pb + cPelvisRotX * cb,
    pPelvisRotY * pb + cPelvisRotY * cb,
    pPelvisRotZ * pb + cPelvisRotZ * cb
  )

  b.spineLower.rotation.set(
    pSpineLRotX * pb + cSpineLRotX * cb,
    pSpineLRotY * pb + cSpineLRotY * cb,
    0
  )
  b.spineUpper.rotation.set(
    pSpineURotX * pb + cSpineURotX * cb,
    pSpineURotY * pb + cSpineURotY * cb,
    0
  )
  b.chest.rotation.set(
    pChestRotX * pb + cChestRotX * cb,
    0,
    pChestRotZ * pb + cChestRotZ * cb
  )

  b.neckBase.rotation.set(
    pNeckBaseRotX * pb + cNeckBaseRotX * cb,
    pNeckBaseRotY * pb + cNeckBaseRotY * cb,
    0
  )
  b.neckMid.rotation.set(
    pNeckMidRotX * pb + cNeckMidRotX * cb,
    pNeckMidRotY * pb + cNeckMidRotY * cb,
    0
  )
  b.head.rotation.set(
    pHeadRotX * pb + cHeadRotX * cb,
    pHeadRotY * pb + cHeadRotY * cb,
    pHeadRotZ * pb + cHeadRotZ * cb
  )

  // Subtle jaw breathing micro-movement
  b.jaw.rotation.x = Math.max(0, breath) * (mode === 'crawl' ? 0.08 : 0.035)

  b.leftShoulder.rotation.z = pLShoulderRotZ * pb + cLShoulderRotZ * cb
  b.rightShoulder.rotation.z = pRShoulderRotZ * pb + cRShoulderRotZ * cb

  b.leftUpperArm.rotation.set(
    pLUArmRotX * pb + cLUArmRotX * cb,
    0,
    pLUArmRotZ * pb + cLUArmRotZ * cb
  )
  b.leftForearm.rotation.x = pLForearmRotX * pb + cLForearmRotX * cb
  b.leftHand.rotation.x = pLHandRotX * pb + cLHandRotX * cb

  b.rightUpperArm.rotation.set(
    pRUArmRotX * pb + cRUArmRotX * cb,
    0,
    pRUArmRotZ * pb + cRUArmRotZ * cb
  )
  b.rightForearm.rotation.x = pRForearmRotX * pb + cRForearmRotX * cb
  b.rightHand.rotation.x = pRHandRotX * pb + cRHandRotX * cb

  b.leftThigh.rotation.set(
    pLThighRotX * pb + cLThighRotX * cb,
    0,
    pLThighRotZ * pb + cLThighRotZ * cb
  )
  b.leftShin.rotation.x = pLShinRotX * pb + cLShinRotX * cb
  b.leftFoot.rotation.x = pLFootRotX * pb + cLFootRotX * cb

  b.rightThigh.rotation.set(
    pRThighRotX * pb + cRThighRotX * cb,
    0,
    pRThighRotZ * pb + cRThighRotZ * cb
  )
  b.rightShin.rotation.x = pRShinRotX * pb + cRShinRotX * cb
  b.rightFoot.rotation.x = pRFootRotX * pb + cRFootRotX * cb

  // Subtle living finger curl (relaxed curled fingers while peeking, splayed while crawling)
  const fCurlBase = mode === 'crawl' ? 0.14 : 0.34 + breath * 0.06
  for (let fi = 0; fi < rig.fingerBones.left.length; fi++) {
    rig.fingerBones.left[fi].rotation.x = fCurlBase + (fi % 2) * 0.05
    rig.fingerBones.right[fi].rotation.x = fCurlBase + ((fi + 1) % 2) * 0.05
  }
}
