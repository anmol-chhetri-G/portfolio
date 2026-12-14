export const BOOT_DURATION = 3.25
export const CRUISE_END = 0.78
export const ACCEL_END = 1.55
export const CHARGE_END = 2.32

const DEFAULT_YAW = 1.48
const DEFAULT_PITCH = 0.05
const BASE_SCALE = 0.78

function decodeB64(b64, TypedArrayCtor) {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i)
  }
  return new TypedArrayCtor(bytes.buffer)
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value))
}

function easeOutCubic(value) {
  return 1 - Math.pow(1 - value, 3)
}

function easeInCubic(value) {
  return value * value * value
}

function falconWave(phase) {
  return Math.sin(phase) + 0.2 * Math.sin(phase * 2 - 0.45)
}

function makeRadialTexture(THREE) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 31)
  gradient.addColorStop(0, 'rgba(255,255,238,1)')
  gradient.addColorStop(0.28, 'rgba(255,190,72,0.95)')
  gradient.addColorStop(0.64, 'rgba(240,86,24,0.42)')
  gradient.addColorStop(1, 'rgba(232,72,36,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makeFlameStreakTexture(THREE) {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 32
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createLinearGradient(0, 16, 128, 16)
  gradient.addColorStop(0, 'rgba(232,68,18,0)')
  gradient.addColorStop(0.32, 'rgba(249,140,24,0.74)')
  gradient.addColorStop(0.76, 'rgba(255,228,112,0.98)')
  gradient.addColorStop(1, 'rgba(255,252,225,0)')
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.ellipse(64, 16, 62, 6, 0, 0, Math.PI * 2)
  ctx.fill()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function createRenderer(THREE, isMobile) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    })
  } catch {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true })
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.92
  renderer.setClearColor(0x000000, 0)
  return renderer
}

function addLights(THREE, scene) {
  const hemiLight = new THREE.HemisphereLight(0xffebd2, 0x0c2236, 0.58)
  const keyLight = new THREE.DirectionalLight(0xfff3de, 0.92)
  keyLight.position.set(140, 210, 150)
  const rimLight = new THREE.DirectionalLight(0xf99d1b, 0.85)
  rimLight.position.set(-180, 90, -120)
  const fillLight = new THREE.DirectionalLight(0x4a7ea8, 0.35)
  fillLight.position.set(-80, -120, 140)
  const flameLight = new THREE.PointLight(0xff7b1c, 0, 420)
  flameLight.position.set(0, 20, 60)

  scene.add(hemiLight, keyLight, rimLight, fillLight, flameLight)
  return flameLight
}

function buildSkeleton(THREE, data) {
  const allBones = []
  const restQuats = []
  const boneByName = {}

  for (let i = 0; i < data.nodes.length; i += 1) {
    const node = data.nodes[i]
    const bone = new THREE.Bone()
    bone.name = node.name
    const matrix = new THREE.Matrix4().fromArray(node.matrix)
    matrix.decompose(bone.position, bone.quaternion, bone.scale)
    allBones.push(bone)
    restQuats.push(bone.quaternion.clone())
    boneByName[node.name] = { bone, idx: i }
  }

  for (let i = 0; i < data.nodes.length; i += 1) {
    const parentIndex = data.nodes[i].parent
    if (parentIndex >= 0) allBones[parentIndex].add(allBones[i])
  }

  const skinBones = data.skinBones.map((index) => allBones[index])
  const inverseBindArray = decodeB64(data.invBind, Float32Array)
  const inverseBindMatrices = []
  for (let i = 0; i < skinBones.length; i += 1) {
    inverseBindMatrices.push(new THREE.Matrix4().fromArray(inverseBindArray, i * 16))
  }

  return {
    rootBone: allBones[0],
    restQuats,
    boneByName,
    skeleton: new THREE.Skeleton(skinBones, inverseBindMatrices),
  }
}

function buildTalonGeometry(THREE, data) {
  const normalBytes = decodeB64(data.nrm8, Int8Array)
  const normals = new Float32Array(normalBytes.length)
  for (let i = 0; i < normalBytes.length; i += 1) normals[i] = normalBytes[i] / 127

  const weightBytes = decodeB64(data.sw8, Uint8Array)
  const weights = new Float32Array(weightBytes.length)
  for (let i = 0; i < weightBytes.length; i += 1) weights[i] = weightBytes[i] / 255

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(decodeB64(data.pos, Float32Array), 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(decodeB64(data.uv, Float32Array), 2))
  geometry.setAttribute(
    'skinIndex',
    new THREE.Uint16BufferAttribute(new Uint16Array(decodeB64(data.si, Uint8Array)), 4),
  )
  geometry.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4))
  geometry.setIndex(new THREE.BufferAttribute(decodeB64(data.idx, Uint16Array), 1))
  data.groups.forEach((group) => geometry.addGroup(group.start, group.count, group.materialIndex))
  return geometry
}

function buildTalonMaterials(THREE, texturesData, onTextureProgress, isDisposed) {
  let loaded = 0
  const textures = []
  const promises = []

  const materials = texturesData.map((uri, index) => {
    const image = new Image()
    const texture = new THREE.Texture(image)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.flipY = true
    texture.wrapS = THREE.MirroredRepeatWrapping
    texture.wrapT = THREE.MirroredRepeatWrapping
    textures.push(texture)

    promises.push(
      new Promise((resolve) => {
        image.onload = () => {
          if (!isDisposed()) {
            texture.needsUpdate = true
            loaded += 1
            onTextureProgress(loaded / texturesData.length)
          }
          resolve()
        }
        image.onerror = () => {
          loaded += 1
          resolve()
        }
      }),
    )
    image.src = uri

    return new THREE.MeshStandardMaterial({
      map: texture,
      side: THREE.DoubleSide,
      roughness: index === 2 ? 0.22 : 0.78,
      metalness: 0.04,
      transparent: false,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    })
  })

  return { materials, textures, texturePromises: promises }
}

function createFlameAuraMaterial(THREE) {
  const uniforms = { uTime: { value: 0 }, uHeat: { value: 0 } }
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    vertexShader: `
      #include <common>
      #include <skinning_pars_vertex>
      uniform float uTime;
      uniform float uHeat;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying float vNoise;
      void main() {
        #include <skinbase_vertex>
        #include <beginnormal_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        float h = clamp(uHeat, 0.0, 1.0);
        float w1 = sin(transformed.x * 0.12 + transformed.y * 0.10 - uTime * 20.0);
        float w2 = cos(transformed.z * 0.14 - transformed.y * 0.12 - uTime * 26.0);
        float turb = 0.5 + 0.5 * (w1 * 0.6 + w2 * 0.4);
        vNoise = turb;
        float shell = (0.65 + h * 2.2) * (0.65 + turb * 0.55);
        float nLen = length(objectNormal);
        transformed += (nLen > 1e-5 ? objectNormal / nLen : vec3(0.0, 1.0, 0.0)) * shell;
        #include <skinning_vertex>
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
        vNormalW = normalize(normalMatrix * objectNormal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uHeat;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying float vNoise;
      void main() {
        float h = clamp(uHeat, 0.0, 1.0);
        if (h < 0.03) discard;
        float ndotv = clamp(abs(dot(normalize(vNormalW), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 1e-4), 1.8);
        vec3 coreCol = vec3(1.0, 0.94, 0.58);
        vec3 midCol = vec3(1.0, 0.55, 0.10);
        vec3 edgeCol = vec3(0.95, 0.28, 0.05);
        vec3 col = mix(midCol, coreCol, smoothstep(0.35, 0.9, vNoise) * h);
        col = mix(col, edgeCol, fresnel * 0.45);
        float flicker = 0.88 + 0.12 * sin(uTime * 34.0 + vNoise * 7.0);
        float alpha = pow(max(h, 1e-4), 1.35) * (0.12 + fresnel * 0.68) * (0.6 + 0.4 * vNoise) * flicker;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
      }
    `,
  })
  return { material, uniforms }
}

function createShroudMaterial(THREE) {
  const uniforms = { uTime: { value: 0 }, uHeat: { value: 0 } }
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      uniform float uHeat;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewDir;
      varying float vBack;
      void main() {
        vUv = uv;
        float back = clamp(1.0 - uv.y, 0.0, 1.0);
        vBack = back;
        vec3 pos = position;
        float angle = atan(pos.y, pos.x);
        float lick = sin(angle * 7.0 + uTime * 16.0) * 0.55 + cos(angle * 11.0 - uTime * 22.0) * 0.45;
        pos.z -= back * back * (14.0 + lick * 18.0) * uHeat;
        pos.xy *= 1.0 + back * lick * 0.10 * uHeat;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vNormalV = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uHeat;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewDir;
      varying float vBack;
      void main() {
        float h = clamp(uHeat, 0.0, 1.0);
        if (h < 0.12) discard;
        float angle = vUv.x * 6.2831853;
        float streaks = 0.5 + 0.5 * sin(angle * 9.0 + vBack * 6.0 - uTime * 20.0);
        float fine = 0.5 + 0.5 * cos(angle * 15.0 - vBack * 11.0 + uTime * 28.0);
        float tongue = streaks * 0.65 + fine * 0.35;
        float flameCutoff = 0.32 + tongue * 0.42;
        float backEdge = 1.0 - smoothstep(flameCutoff, 1.0, vBack);
        float ndotv = clamp(abs(dot(normalize(vNormalV), normalize(vViewDir))), 0.0, 1.0);
        float rim = pow(max(1.0 - ndotv, 1e-4), 1.35);
        vec3 noseGold = vec3(1.0, 0.96, 0.65);
        vec3 midAmber = vec3(1.0, 0.62, 0.12);
        vec3 tailRed = vec3(0.95, 0.28, 0.05);
        vec3 col = mix(noseGold, midAmber, smoothstep(0.08, 0.55, vBack));
        col = mix(col, tailRed, smoothstep(0.55, 0.96, vBack));
        float silhouetteWindow = 0.10 + rim * 0.84 + smoothstep(0.0, 0.20, 1.0 - vBack) * 0.28;
        float flicker = 0.9 + 0.1 * sin(uTime * 32.0 + tongue * 6.0);
        float alpha = pow(max(h, 1e-4), 1.6) * backEdge * silhouetteWindow * (0.58 + 0.42 * tongue) * flicker * 0.46;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.58));
      }
    `,
  })
  return { material, uniforms }
}

function buildParticles(THREE, scene, quality, isMobile) {
  const disposableGeometries = []
  const disposableMaterials = []
  const disposableTextures = []

  const streakTexture = makeFlameStreakTexture(THREE)
  disposableTextures.push(streakTexture)

  const shardGeometry = new THREE.PlaneGeometry(34, 4.8)
  const shardAlphas = new Float32Array(quality.shards)
  const shardAlphaAttr = new THREE.InstancedBufferAttribute(shardAlphas, 1).setUsage(
    THREE.DynamicDrawUsage,
  )
  shardGeometry.setAttribute('aAlpha', shardAlphaAttr)
  disposableGeometries.push(shardGeometry)

  const shardMaterial = new THREE.MeshBasicMaterial({
    map: streakTexture,
    color: 0xffffff,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  })
  shardMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <color_pars_vertex>',
        '#include <color_pars_vertex>\nattribute float aAlpha;\nvarying float vInstanceAlpha;',
      )
      .replace('#include <color_vertex>', '#include <color_vertex>\nvInstanceAlpha = aAlpha;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <color_pars_fragment>',
        '#include <color_pars_fragment>\nvarying float vInstanceAlpha;',
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vInstanceAlpha;')
  }
  disposableMaterials.push(shardMaterial)

  const flameShardMesh = new THREE.InstancedMesh(shardGeometry, shardMaterial, quality.shards)
  flameShardMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  flameShardMesh.frustumCulled = false
  flameShardMesh.renderOrder = 4
  scene.add(flameShardMesh)

  const shardColors = [
    new THREE.Color(0xfff3b0),
    new THREE.Color(0xffa424),
    new THREE.Color(0xf05218),
  ]
  const flameShards = Array.from({ length: quality.shards }, (_, index) => ({
    index,
    x: 0,
    y: 0,
    z: 0,
    life: 0,
    speed: 0,
    vy: 0,
    vz: 0,
    angle: 0,
    baseLen: 0.65 + Math.random() * 1.15,
    color: shardColors[index % shardColors.length],
  }))

  const dummy = new THREE.Object3D()
  function resetShard(shard, heat, x, y, z) {
    const spreadY = 14 + heat * 19
    const spreadZ = 18 + heat * 15
    shard.x = x - 12 + (Math.random() - 0.5) * 38
    shard.y = y + 5 + (Math.random() - 0.5) * spreadY
    shard.z = z + (Math.random() - 0.5) * spreadZ
    shard.speed = 180 + heat * 540 + Math.random() * (100 + heat * 250)
    shard.vy = (Math.random() - 0.5) * (14 + heat * 30)
    shard.vz = (Math.random() - 0.5) * (14 + heat * 26)
    shard.life = 0.24 + Math.random() * (0.48 - heat * 0.14)
    shard.angle = (Math.random() - 0.5) * 0.35
  }
  flameShards.forEach((shard) => {
    resetShard(shard, 0, 0, 0, 0)
    dummy.position.set(shard.x, shard.y, shard.z)
    dummy.rotation.set(0, 0, shard.angle)
    dummy.scale.setScalar(0.001)
    dummy.updateMatrix()
    flameShardMesh.setMatrixAt(shard.index, dummy.matrix)
    flameShardMesh.setColorAt(shard.index, shard.color)
    shardAlphas[shard.index] = 0
  })
  if (flameShardMesh.instanceColor) flameShardMesh.instanceColor.needsUpdate = true
  shardAlphaAttr.needsUpdate = true

  const speedGeometry = new THREE.PlaneGeometry(88, 1.3)
  disposableGeometries.push(speedGeometry)
  const speedMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.08,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  })
  disposableMaterials.push(speedMaterial)

  const speedMesh = new THREE.InstancedMesh(speedGeometry, speedMaterial, quality.streaks)
  speedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  speedMesh.frustumCulled = false
  speedMesh.renderOrder = 3
  scene.add(speedMesh)

  const speedStreaks = Array.from({ length: quality.streaks }, (_, index) => {
    speedMesh.setColorAt(index, new THREE.Color(index % 2 === 0 ? 0xf99d1b : 0xfff2cc))
    return {
      index,
      x: (Math.random() - 0.5) * 680,
      y: (Math.random() - 0.42) * 300,
      z: (Math.random() - 0.5) * 260,
      speed: 260 + Math.random() * 300,
    }
  })
  if (speedMesh.instanceColor) speedMesh.instanceColor.needsUpdate = true

  const emberTexture = makeRadialTexture(THREE)
  disposableTextures.push(emberTexture)
  const emberPositions = new Float32Array(quality.embers * 3)
  const emberVelocities = Array.from({ length: quality.embers }, () => ({
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 0,
  }))
  const emberGeometry = new THREE.BufferGeometry()
  emberGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(emberPositions, 3).setUsage(THREE.DynamicDrawUsage),
  )
  disposableGeometries.push(emberGeometry)

  const emberMaterial = new THREE.PointsMaterial({
    map: emberTexture,
    color: 0xffb64e,
    size: isMobile ? 12 : 15,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    alphaTest: 0.015,
    toneMapped: false,
  })
  disposableMaterials.push(emberMaterial)

  const emberPoints = new THREE.Points(emberGeometry, emberMaterial)
  emberPoints.frustumCulled = false
  emberPoints.renderOrder = 5
  scene.add(emberPoints)

  function resetEmber(index, heat, x, y, z) {
    const particle = emberVelocities[index]
    particle.x = x - 12 + (Math.random() - 0.5) * 34
    particle.y = y + (Math.random() - 0.5) * (24 + heat * 32)
    particle.z = z + (Math.random() - 0.5) * (18 + heat * 24)
    particle.vx = -24 - Math.random() * (55 + heat * 90)
    particle.vy = (Math.random() - 0.5) * (24 + heat * 42)
    particle.vz = (Math.random() - 0.5) * (20 + heat * 32)
    particle.life = 0.22 + Math.random() * 0.52
  }
  emberVelocities.forEach((_, index) => {
    resetEmber(index, 0, 0, 0, 0)
    emberPositions[index * 3] = 10000
    emberPositions[index * 3 + 1] = 10000
    emberPositions[index * 3 + 2] = 10000
  })
  emberGeometry.attributes.position.needsUpdate = true

  return {
    dummy,
    flameShardMesh,
    flameShards,
    shardAlphas,
    shardAlphaAttr,
    resetShard,
    speedMesh,
    speedStreaks,
    speedMaterial,
    emberPoints,
    emberPositions,
    emberVelocities,
    emberGeometry,
    emberMaterial,
    resetEmber,
    disposableGeometries,
    disposableMaterials,
    disposableTextures,
  }
}

function sampleBootMotion(bt, orbitYaw, orbitPitch) {
  let heat = 0.025
  let posX = 0
  let posY = 0
  let posZ = 0
  let rotY = orbitYaw
  let scale = BASE_SCALE
  let lightBloom = 0
  let phase = 'cruise'
  let progress = 8
  let status = 'BOOT // CRUISING FLIGHT'

  if (bt < CRUISE_END) {
    const u = clamp01(bt / CRUISE_END)
    const entry = easeOutCubic(Math.min(1, bt / 0.46))
    posX = -220 * (1 - entry)
    posY = 16 * (1 - entry)
    heat = 0.025 + easeInCubic(u) * 0.08
    progress = 8 + u * 20
  } else if (bt < ACCEL_END) {
    const u = clamp01((bt - CRUISE_END) / (ACCEL_END - CRUISE_END))
    const eased = easeInCubic(u)
    heat = 0.1 + eased * 0.3
    posX = -10 * eased
    posY = 3 * Math.sin(u * Math.PI)
    scale = BASE_SCALE * (1 + 0.015 * eased)
    phase = 'accelerate'
    progress = 28 + u * 24
    status = 'ACCELERATION // GATHERING HEAT'
  } else if (bt < CHARGE_END) {
    const u = clamp01((bt - ACCEL_END) / (CHARGE_END - ACCEL_END))
    const coil = easeOutCubic(u)
    heat = 0.4 + 0.6 * coil
    posX = -54 * coil
    posY = -6 * coil
    posZ = 14 * coil
    scale = BASE_SCALE * (1 + 0.035 * coil)
    lightBloom = Math.pow(u, 2.15) * 0.24
    phase = 'ignite'
    progress = 52 + u * 25
    status = 'FLAME CHARGE // IGNITION'
  } else {
    const dashProgress = clamp01((bt - CHARGE_END) / (BOOT_DURATION - CHARGE_END))
    const dash = easeInCubic(dashProgress)
    heat = 1
    posX = -54 + dash * 690
    posY = -6 + dash * 17
    posZ = 14 - dash * 76
    rotY = orbitYaw + dash * 0.13
    scale = BASE_SCALE * (1.035 - dash * 0.13)
    lightBloom = clamp01(0.08 + Math.pow(dashProgress, 1.55) * 0.82)
    phase = 'dash'
    progress = 77 + dashProgress * 17
    status = 'FLAME CHARGE // FULL VELOCITY'
  }

  return { heat, posX, posY, posZ, rotY, rotX: orbitPitch, scale, lightBloom, phase, progress, status }
}

/**
 * Mounts the interactive Three.js 51-bone Talonflame Flame Charge scene.
 * Returns `{ resize, renderFrame, dispose }` on success.
 */
export async function initTalonThreeScene({
  THREE,
  talonData,
  mountEl,
  isDisposed,
  isAppReady = () => true,
  onProgress,
  onPhaseChange,
  onReadout,
  onHeatFx,
  onContextLost,
  onContextRestored,
  onComplete,
}) {
  const isMobile =
    window.matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 1, 2200)
  const renderer = createRenderer(THREE, isMobile)
  if (isDisposed()) {
    renderer.dispose()
    return null
  }
  mountEl.appendChild(renderer.domElement)

  const resize = () => {
    const width = Math.max(1, window.innerWidth)
    const height = Math.max(1, window.innerHeight)
    const portrait = width < 700
    camera.aspect = width / height
    camera.fov = portrait ? 40 : 34
    camera.position.set(0, portrait ? 24 : 18, portrait ? 790 : 465)
    camera.lookAt(0, 8, 0)
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, portrait ? 1.15 : 1.65))
    renderer.setSize(width, height, false)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
  }
  resize()

  const flameLight = addLights(THREE, scene)
  const { rootBone, restQuats, boneByName, skeleton } = buildSkeleton(THREE, talonData)
  const geometry = buildTalonGeometry(THREE, talonData)
  const { materials, textures, texturePromises } = buildTalonMaterials(
    THREE,
    talonData.textures,
    (ratio) => onProgress(ratio * 12, 'BOOT // LOADING FEATHER TEXTURES'),
    isDisposed,
  )

  const skinnedMesh = new THREE.SkinnedMesh(geometry, materials)
  skinnedMesh.frustumCulled = false

  const modelPivot = new THREE.Group()
  const flightPose = new THREE.Group()
  const zUpFix = new THREE.Group()
  flightPose.rotation.x = 0.84
  flightPose.position.set(0, 14, 0)
  zUpFix.rotation.x = -Math.PI / 2
  zUpFix.position.set(0, -48, 0)
  zUpFix.add(rootBone, skinnedMesh)
  flightPose.add(zUpFix)
  modelPivot.add(flightPose)
  scene.add(modelPivot)
  scene.updateMatrixWorld(true)
  skinnedMesh.bind(skeleton, skinnedMesh.matrixWorld.clone())

  const { material: flameAuraMaterial, uniforms: auraUniforms } = createFlameAuraMaterial(THREE)
  const flameAuraMesh = new THREE.SkinnedMesh(geometry, flameAuraMaterial)
  flameAuraMesh.frustumCulled = false
  zUpFix.add(flameAuraMesh)
  scene.updateMatrixWorld(true)
  flameAuraMesh.bind(skeleton, skinnedMesh.matrixWorld.clone())

  const flameGroup = new THREE.Group()
  const shroudGeometry = new THREE.SphereGeometry(52, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62)
  shroudGeometry.rotateX(Math.PI / 2)
  shroudGeometry.scale(0.62, 0.52, 1.62)
  const { material: shroudMaterial, uniforms: shroudUniforms } = createShroudMaterial(THREE)
  const flameShroud = new THREE.Mesh(shroudGeometry, shroudMaterial)
  flameShroud.position.set(0, 8, -34)
  flameGroup.add(flameShroud)

  const chargeRingGeometry = new THREE.TorusGeometry(46, 2.4, 12, 48)
  const chargeRingMaterial = new THREE.MeshBasicMaterial({
    color: 0xffa724,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  })
  const chargeRing = new THREE.Mesh(chargeRingGeometry, chargeRingMaterial)
  chargeRing.position.set(0, 6, -8)
  chargeRing.rotation.set(0.22, -0.32, 0)
  flameGroup.add(chargeRing)
  modelPivot.add(flameGroup)

  const quality = isMobile
    ? { shards: 58, streaks: 15, embers: 30 }
    : { shards: 116, streaks: 30, embers: 58 }
  const particles = buildParticles(THREE, scene, quality, isMobile)

  const tempQuaternion = new THREE.Quaternion()
  const tempEuler = new THREE.Euler()
  function poseBone(name, rx, ry, rz) {
    const entry = boneByName[name]
    if (!entry) return
    tempEuler.set(rx, ry, rz, 'XYZ')
    tempQuaternion.setFromEuler(tempEuler)
    entry.bone.quaternion.copy(restQuats[entry.idx]).multiply(tempQuaternion)
  }

  const state = {
    bootTime: 0,
    simTime: 0,
    wingPhase: 0,
    heat: 0,
    orbitYaw: DEFAULT_YAW,
    orbitPitch: DEFAULT_PITCH,
    dragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    webglLost: false,
    completed: false,
  }

  const updateRig = (bootDt, fxDt) => {
    state.simTime += fxDt
    const pageReady = isAppReady()
    state.bootTime += bootDt

    if (!pageReady && state.bootTime > CHARGE_END) {
      state.bootTime = CHARGE_END
    }

    if (!state.completed && pageReady && state.bootTime >= BOOT_DURATION) {
      state.bootTime = BOOT_DURATION
      state.completed = true
      onComplete()
      return
    }

    const waitingForPage = !pageReady && state.bootTime >= CHARGE_END
    const motion = waitingForPage
      ? {
          heat: 0.42 + Math.sin(state.simTime * 2.2) * 0.05,
          posX: -54,
          posY: -6 + Math.sin(state.simTime * 1.8) * 3,
          posZ: 14,
          rotY: state.orbitYaw,
          rotX: state.orbitPitch,
          scale: BASE_SCALE * 1.03,
          lightBloom: 0.06 + Math.sin(state.simTime * 2.4) * 0.02,
          phase: 'ignite',
          progress: 78,
          status: 'SYSTEM SYNC // LOADING PORTFOLIO',
        }
      : sampleBootMotion(state.bootTime, state.orbitYaw, state.orbitPitch)

    state.heat = motion.heat
    onPhaseChange(motion.phase)
    onProgress(motion.progress, motion.status)

    const beatFrequency = 6.8 + motion.heat * 9.5
    state.wingPhase += fxDt * beatFrequency
    const wing = state.wingPhase
    const diveTuck = Math.pow(motion.heat, 1.3)
    const armFlap = 0.18 - diveTuck * 0.18 + falconWave(wing) * (0.42 - diveTuck * 0.24)
    const armSweep = -0.08 + diveTuck * 0.46 + Math.cos(wing) * (0.16 - diveTuck * 0.08)
    const foreFlap = 0.06 - diveTuck * 0.08 + falconWave(wing - 0.65) * (0.34 - diveTuck * 0.18)
    const handFlap = 0.04 - diveTuck * 0.06 + falconWave(wing - 1.25) * (0.38 - diveTuck * 0.2)
    const upstrokeFold = Math.max(0, armFlap) * (0.14 + diveTuck * 0.16)

    poseBone('LShoulder', 0, armSweep * 0.3, armFlap * 0.22)
    poseBone('LArm', 0, armSweep, armFlap)
    poseBone('LForeArm', 0, upstrokeFold + diveTuck * 0.1, foreFlap)
    poseBone('LHand', 0, upstrokeFold * 0.45, handFlap)
    poseBone('LFinger', 0, 0, handFlap * 0.5)
    poseBone('RShoulder', 0, armSweep * 0.3, -armFlap * 0.22)
    poseBone('RArm', 0, armSweep, -armFlap)
    poseBone('RForeArm', 0, upstrokeFold + diveTuck * 0.1, -foreFlap)
    poseBone('RHand', 0, upstrokeFold * 0.45, -handFlap)
    poseBone('RFinger', 0, 0, -handFlap * 0.5)

    const bodyPitch = Math.cos(wing - 0.3) * (0.045 - diveTuck * 0.025)
    flightPose.rotation.x = 0.86 + diveTuck * 0.18
    poseBone('Spine', 0, -0.08 + bodyPitch * 0.3, 0)
    poseBone('Neck', 0, -0.16 - bodyPitch * 0.32, 0)
    poseBone('Head', 0, -0.12 - bodyPitch * 0.22, Math.sin(state.simTime * 1.5) * 0.02)
    poseBone('LowerJaw', 0, 0, 0)
    poseBone('FeelerA1', 0, -0.08 + Math.sin(wing - 0.4) * 0.08, 0)
    poseBone('FeelerA2', 0, -0.08 + Math.sin(wing - 0.8) * 0.1, 0)

    const tailWave = Math.sin(wing - 0.9) * (0.08 - diveTuck * 0.04)
    poseBone('Tail1', 0, -0.12 - diveTuck * 0.14 + tailWave, 0)
    poseBone('Tail2', 0, tailWave * 1.05, 0)
    poseBone('LThigh', 0, 0.38 + diveTuck * 0.16, 0)
    poseBone('RThigh', 0, 0.38 + diveTuck * 0.16, 0)
    poseBone('LLeg', 0, -0.26 - diveTuck * 0.1, 0)
    poseBone('RLeg', 0, -0.26 - diveTuck * 0.1, 0)

    const liftY = -Math.sin(wing - 0.35) * (8.0 - diveTuck * 4.5)
    const microX = motion.heat > 0.72 ? Math.sin(state.simTime * 47) * 0.8 * motion.heat : 0
    const microY = motion.heat > 0.72 ? Math.sin(state.simTime * 53 + 1.2) * 0.65 * motion.heat : 0
    modelPivot.position.set(motion.posX + microX, motion.posY + liftY + microY, motion.posZ)
    modelPivot.rotation.set(motion.rotX + bodyPitch, motion.rotY, -diveTuck * 0.04)
    modelPivot.scale.setScalar(motion.scale)

    const flicker = 0.9 + Math.sin(state.simTime * 38) * 0.1
    const auraAlpha = Math.pow(motion.heat, 1.45)
    auraUniforms.uTime.value = state.simTime
    auraUniforms.uHeat.value = motion.heat
    flameAuraMesh.visible = motion.heat > 0.035
    shroudUniforms.uTime.value = state.simTime
    shroudUniforms.uHeat.value = motion.heat
    flameShroud.visible = motion.heat > 0.16

    const ringPulse = (state.simTime * 0.92) % 1
    chargeRing.visible = motion.heat > 0.48
    chargeRingMaterial.opacity =
      Math.max(0, (motion.heat - 0.42) / 0.58) * (1 - ringPulse) * 0.72 * flicker
    chargeRing.scale.setScalar(0.72 + ringPulse * 0.86)
    chargeRing.position.z = 8 - ringPulse * 50

    flameLight.intensity = 0.12 + auraAlpha * 3.4 * flicker + motion.lightBloom * 3.8
    flameLight.position.set(motion.posX + 20, motion.posY + 16, motion.posZ + 55)
    materials.forEach((material, index) => {
      if (index !== 2) {
        material.emissive.setHex(
          motion.lightBloom > 0.45 ? 0xffe6a3 : motion.heat > 0.72 ? 0xff8418 : 0xe84824,
        )
        material.emissiveIntensity = (auraAlpha * 0.34 + motion.lightBloom * 0.6) * flicker
      }
    })

    onHeatFx({ auraAlpha, lightBloom: motion.lightBloom })

    const { dummy } = particles
    for (const shard of particles.flameShards) {
      shard.life -= fxDt * (0.95 + motion.heat * 1.75)
      if (shard.life <= 0) {
        particles.resetShard(shard, motion.heat, motion.posX, motion.posY + liftY, motion.posZ)
      } else {
        shard.x -= shard.speed * fxDt
        shard.y += shard.vy * fxDt
        shard.z += shard.vz * fxDt
      }
      const lifeFade = clamp01(shard.life * 3.2)
      dummy.position.set(shard.x, shard.y, shard.z)
      dummy.rotation.set(0, 0, shard.angle)
      dummy.scale.set(shard.baseLen * (0.65 + auraAlpha * 1.85), 0.55 + auraAlpha * 0.95, 1)
      dummy.updateMatrix()
      particles.flameShardMesh.setMatrixAt(shard.index, dummy.matrix)
      particles.shardAlphas[shard.index] = (0.04 + auraAlpha * 0.68) * lifeFade
    }
    particles.flameShardMesh.instanceMatrix.needsUpdate = true
    particles.shardAlphaAttr.needsUpdate = true

    for (const streak of particles.speedStreaks) {
      streak.x -= streak.speed * (1.15 + motion.heat * 4.2) * fxDt
      if (streak.x < -390) {
        streak.x = 390 + Math.random() * 130
        streak.y = (Math.random() - 0.42) * 300
      }
      dummy.position.set(streak.x, streak.y, streak.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(0.65 + auraAlpha * 2.3, 1, 1)
      dummy.updateMatrix()
      particles.speedMesh.setMatrixAt(streak.index, dummy.matrix)
    }
    particles.speedMesh.instanceMatrix.needsUpdate = true
    particles.speedMaterial.opacity = 0.05 + auraAlpha * 0.36

    for (let i = 0; i < particles.emberVelocities.length; i += 1) {
      const particle = particles.emberVelocities[i]
      if (particle.life <= 0) {
        particles.resetEmber(i, motion.heat, motion.posX, motion.posY + liftY, motion.posZ)
      } else {
        particle.life -= fxDt * (0.8 + motion.heat * 1.45)
        particle.x += particle.vx * fxDt
        particle.y += particle.vy * fxDt
        particle.z += particle.vz * fxDt
      }
      const idx = i * 3
      if (particle.life > 0 && motion.heat > 0.06) {
        particles.emberPositions[idx] = particle.x
        particles.emberPositions[idx + 1] = particle.y
        particles.emberPositions[idx + 2] = particle.z
      } else {
        particles.emberPositions[idx] = 10000
        particles.emberPositions[idx + 1] = 10000
        particles.emberPositions[idx + 2] = 10000
      }
    }
    particles.emberGeometry.attributes.position.needsUpdate = true
    particles.emberMaterial.opacity = 0.06 + auraAlpha * 0.88

    onReadout(
      waitingForPage
        ? 'FLIGHT SYSTEMS READY · WAITING FOR BROWSER LOAD'
        : `FLAME CHARGE · ${Math.round(motion.heat * 100)}% OUTPUT`,
    )
  }

  const canvas = renderer.domElement
  const onPointerDown = (e) => {
    state.dragging = true
    state.lastPointerX = e.clientX
    state.lastPointerY = e.clientY
    mountEl.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (!state.dragging) return
    const dx = e.clientX - state.lastPointerX
    const dy = e.clientY - state.lastPointerY
    state.lastPointerX = e.clientX
    state.lastPointerY = e.clientY
    state.orbitYaw += dx * 0.008
    state.orbitPitch = Math.max(-0.72, Math.min(0.72, state.orbitPitch + dy * 0.006))
  }
  const releasePointer = () => {
    state.dragging = false
  }
  const handleLost = (e) => {
    e.preventDefault()
    state.webglLost = true
    onContextLost()
  }
  const handleRestored = () => {
    state.webglLost = false
    renderer.resetState()
    onContextRestored()
  }

  mountEl.addEventListener('pointerdown', onPointerDown)
  mountEl.addEventListener('pointermove', onPointerMove)
  mountEl.addEventListener('pointerup', releasePointer)
  mountEl.addEventListener('pointercancel', releasePointer)
  mountEl.addEventListener('lostpointercapture', releasePointer)
  canvas.addEventListener('webglcontextlost', handleLost, false)
  canvas.addEventListener('webglcontextrestored', handleRestored, false)
  window.addEventListener('resize', resize, { passive: true })

  await Promise.allSettled(texturePromises)

  const renderFrame = (rawSec) => {
    const bootDt = Math.min(0.15, Math.max(0, rawSec))
    const fxDt = Math.min(0.05, Math.max(0, rawSec))
    updateRig(bootDt, fxDt)
    if (!state.completed && !state.webglLost) {
      try {
        renderer.render(scene, camera)
      } catch {
        state.webglLost = true
        onContextLost()
      }
    }
  }

  const dispose = () => {
    window.removeEventListener('resize', resize)
    mountEl.removeEventListener('pointerdown', onPointerDown)
    mountEl.removeEventListener('pointermove', onPointerMove)
    mountEl.removeEventListener('pointerup', releasePointer)
    mountEl.removeEventListener('pointercancel', releasePointer)
    mountEl.removeEventListener('lostpointercapture', releasePointer)
    canvas.removeEventListener('webglcontextlost', handleLost, false)
    canvas.removeEventListener('webglcontextrestored', handleRestored, false)

    geometry.dispose()
    shroudGeometry.dispose()
    chargeRingGeometry.dispose()
    flameAuraMaterial.dispose()
    shroudMaterial.dispose()
    chargeRingMaterial.dispose()
    materials.forEach((m) => m.dispose())
    textures.forEach((t) => t.dispose())
    particles.disposableGeometries.forEach((g) => g.dispose())
    particles.disposableMaterials.forEach((m) => m.dispose())
    particles.disposableTextures.forEach((t) => t.dispose())
    renderer.dispose()
    mountEl.replaceChildren()
  }

  return { renderFrame, dispose }
}
