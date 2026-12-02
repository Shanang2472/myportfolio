import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import {
  Flame, Maximize2, Minus, Music2, Plus, RotateCcw, Snowflake,
  Sparkles, TreePine, Volume2,
} from 'lucide-react'
import christmasMusic from '../Christmas Cheer.mp3'
import './ChristmasExperience.css'

const TREE_HEIGHT = 5.4
const TREE_RADIUS = 1.72
const GOLD = 0xe9bd63

type SceneSettings = {
  lightsOn: boolean
  snowOn: boolean
  fireOn: boolean
}

type FireworkBurst = {
  points: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>
  velocities: THREE.Vector3[]
  age: number
  lifetime: number
}

function makeNoiseTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D context is unavailable.')

  context.fillStyle = '#655344'
  context.fillRect(0, 0, 256, 256)
  for (let index = 0; index < 1800; index += 1) {
    const lightness = 35 + Math.random() * 45
    context.fillStyle = `rgba(${lightness + 26},${lightness + 12},${lightness},${Math.random() * 0.18})`
    context.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 3)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(5, 5)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function addBox(
  parent: THREE.Object3D,
  size: THREE.Vector3Tuple,
  position: THREE.Vector3Tuple,
  material: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
  mesh.position.set(...position)
  mesh.castShadow = castShadow
  mesh.receiveShadow = receiveShadow
  parent.add(mesh)
  return mesh
}

function addBranch(
  parent: THREE.Object3D,
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number,
  material: THREE.Material,
): void {
  const direction = new THREE.Vector3().subVectors(end, start)
  const branch = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.08, radius, direction.length(), 5),
    material,
  )
  branch.position.copy(start).add(end).multiplyScalar(0.5)
  branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  branch.castShadow = true
  parent.add(branch)
}

function createSnowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D context is unavailable.')
  const center = 32
  context.strokeStyle = '#ffffff'
  context.lineWidth = 3
  context.lineCap = 'round'
  for (let arm = 0; arm < 6; arm += 1) {
    context.save()
    context.translate(center, center)
    context.rotate((Math.PI * arm) / 3)
    context.beginPath()
    context.moveTo(0, 0)
    context.lineTo(0, -25)
    context.moveTo(0, -16)
    context.lineTo(-7, -22)
    context.moveTo(0, -16)
    context.lineTo(7, -22)
    context.stroke()
    context.restore()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function createTree(scene: THREE.Scene): {
  rotatingGroup: THREE.Group
  ornaments: THREE.Group[]
  bulbs: Array<{ material: THREE.MeshStandardMaterial; phase: number; hue: number }>
  star: THREE.Group
  garland: THREE.Mesh
} {
  const rotatingGroup = new THREE.Group()
  rotatingGroup.position.set(-1.35, 0, 0)
  scene.add(rotatingGroup)

  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x493122, roughness: 0.94 })
  const barkTexture = makeNoiseTexture()
  trunkMaterial.map = barkTexture
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 1.1, 12), trunkMaterial)
  trunk.position.y = 0.52
  trunk.castShadow = true
  rotatingGroup.add(trunk)

  const branchMaterial = new THREE.MeshStandardMaterial({ color: 0x153b2a, roughness: 0.92 })
  const deepBranchMaterial = new THREE.MeshStandardMaterial({ color: 0x0d2b20, roughness: 0.98 })
  const needleMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x214c35, roughness: 0.79, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0x2d5a3d, roughness: 0.76, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0x183c2b, roughness: 0.82, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0x376548, roughness: 0.78, side: THREE.DoubleSide }),
  ]

  const undergrowth = new THREE.Mesh(
    new THREE.ConeGeometry(TREE_RADIUS * 0.96, TREE_HEIGHT, 64, 18),
    new THREE.MeshStandardMaterial({ color: 0x112f23, roughness: 0.88 }),
  )
  undergrowth.position.y = TREE_HEIGHT / 2 + 0.24
  undergrowth.castShadow = true
  undergrowth.receiveShadow = true
  rotatingGroup.add(undergrowth)

  const branchRows = 19
  for (let row = 0; row < branchRows; row += 1) {
    const t = row / (branchRows - 1)
    const y = 0.42 + t * (TREE_HEIGHT - 0.45)
    const radius = TREE_RADIUS * Math.pow(1 - t, 0.82) + 0.04
    const branchCount = Math.max(5, Math.round(13 - t * 5))
    for (let branchIndex = 0; branchIndex < branchCount; branchIndex += 1) {
      const angle = branchIndex * Math.PI * 2 / branchCount + row * 0.47
      const reach = radius * (0.82 + Math.random() * 0.22)
      const drop = 0.12 + (1 - t) * 0.26
      const end = new THREE.Vector3(Math.cos(angle) * reach, y - drop, Math.sin(angle) * reach)
      const start = new THREE.Vector3(0, y + 0.09, 0)
      addBranch(rotatingGroup, start, end, Math.max(0.018, 0.065 * (1 - t * 0.75)), branchMaterial)

      for (let twig = 0; twig < 3; twig += 1) {
        const along = 0.48 + twig * 0.17
        const twigStart = start.clone().lerp(end, along)
        const side = (twig - 1) * 0.12
        const twigEnd = end.clone().add(new THREE.Vector3(
          Math.cos(angle + Math.PI / 2) * side,
          0.05 + Math.random() * 0.06,
          Math.sin(angle + Math.PI / 2) * side,
        ))
        addBranch(rotatingGroup, twigStart, twigEnd, Math.max(0.009, 0.027 * (1 - t * 0.7)), deepBranchMaterial)
      }
    }
  }

  const needleCount = window.innerWidth < 700 ? 10000 : 18500
  const needleGeometry = new THREE.ConeGeometry(0.009, 0.14, 4, 1)
  const needles = new THREE.InstancedMesh(needleGeometry, needleMaterials[0], needleCount)
  needles.castShadow = false
  needles.receiveShadow = false
  const dummy = new THREE.Object3D()
  const outward = new THREE.Vector3()
  const upAxis = new THREE.Vector3(0, 1, 0)
  for (let index = 0; index < needleCount; index += 1) {
    const t = Math.pow(Math.random(), 0.87)
    const y = 0.52 + t * (TREE_HEIGHT - 0.5)
    const radius = TREE_RADIUS * Math.pow(1 - t, 0.82) + 0.035
    const angle = Math.random() * Math.PI * 2
    const ringRadius = radius * (0.66 + Math.random() * 0.4)
    dummy.position.set(Math.cos(angle) * ringRadius, y, Math.sin(angle) * ringRadius)
    outward.set(Math.cos(angle) * (0.78 + Math.random() * 0.3), -0.34 + Math.random() * 0.35, Math.sin(angle) * (0.78 + Math.random() * 0.3)).normalize()
    dummy.quaternion.setFromUnitVectors(upAxis, outward)
    dummy.rotateY(Math.random() * Math.PI * 2)
    const scale = 0.65 + Math.random() * 0.85
    dummy.scale.set(scale, scale, scale)
    dummy.updateMatrix()
    needles.setMatrixAt(index, dummy.matrix)
    const tint = needleMaterials[Math.floor(Math.random() * needleMaterials.length)].color
    needles.setColorAt(index, tint)
  }
  rotatingGroup.add(needles)

  const ornaments: THREE.Group[] = []
  const ornamentColors = [0x9d1828, 0xc28b35, 0xd7d0bc, 0x7d1d25]
  for (let index = 0; index < 42; index += 1) {
    const t = 0.12 + (index % 10) / 11 * 0.78
    const angle = index * 2.399 + Math.floor(index / 10) * 0.42
    const radius = TREE_RADIUS * Math.pow(1 - t, 0.82) + 0.07
    const size = 0.085 + (index % 4) * 0.014
    const ornament = new THREE.Group()
    ornament.position.set(Math.cos(angle) * radius, 0.48 + t * (TREE_HEIGHT - 0.38), Math.sin(angle) * radius)
    const material = new THREE.MeshPhysicalMaterial({
      color: ornamentColors[index % ornamentColors.length],
      metalness: index % 4 === 1 ? 0.78 : 0.28,
      roughness: 0.12 + (index % 3) * 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.8,
    })
    const ball = new THREE.Mesh(new THREE.SphereGeometry(size, 24, 20), material)
    ball.castShadow = true
    ball.receiveShadow = true
    ornament.add(ball)

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(size * 0.22, size * 0.28, size * 0.23, 8),
      new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.84, roughness: 0.22 }),
    )
    cap.position.y = size * 0.94
    ornament.add(cap)
    const hook = new THREE.Mesh(
      new THREE.TorusGeometry(size * 0.13, 0.008, 6, 12),
      new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.8, roughness: 0.25 }),
    )
    hook.position.y = size * 1.12
    ornament.add(hook)
    ornament.userData.spin = (Math.random() - 0.5) * 0.5
    ornaments.push(ornament)
    rotatingGroup.add(ornament)
  }

  const garlandPoints: THREE.Vector3[] = []
  for (let step = 0; step <= 320; step += 1) {
    const t = step / 320
    const angle = t * Math.PI * 2 * 6.5
    const radius = TREE_RADIUS * Math.pow(1 - t, 0.82) + 0.055
    garlandPoints.push(new THREE.Vector3(Math.cos(angle) * radius, 0.55 + t * (TREE_HEIGHT - 0.3), Math.sin(angle) * radius))
  }
  const garland = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(garlandPoints), 420, 0.022, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xd2a64e, metalness: 0.76, roughness: 0.25 }),
  )
  rotatingGroup.add(garland)

  const bulbs: Array<{ material: THREE.MeshStandardMaterial; phase: number; hue: number }> = []
  const bulbColors = [0xffe6a3, 0xff4b37, 0x45d69a, 0x6bbaff]
  for (let index = 0; index < 190; index += 1) {
    const t = (index + 0.5) / 190
    const angle = index * 2.4
    const radius = TREE_RADIUS * Math.pow(1 - t, 0.82) + 0.065
    const position = new THREE.Vector3(Math.cos(angle) * radius, 0.54 + t * (TREE_HEIGHT - 0.28), Math.sin(angle) * radius)
    const color = bulbColors[index % bulbColors.length]
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.15,
    })
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 8), material)
    bulb.position.copy(position)
    rotatingGroup.add(bulb)
    bulbs.push({ material, phase: Math.random() * Math.PI * 2, hue: index % bulbColors.length })
  }

  const star = new THREE.Group()
  star.position.y = TREE_HEIGHT + 0.49
  const starShape = new THREE.Shape()
  for (let point = 0; point < 10; point += 1) {
    const angle = point * Math.PI / 5 - Math.PI / 2
    const radius = point % 2 === 0 ? 0.34 : 0.15
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (point === 0) starShape.moveTo(x, y)
    else starShape.lineTo(x, y)
  }
  starShape.closePath()
  const starMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.09, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.035, bevelThickness: 0.035 }),
    new THREE.MeshPhysicalMaterial({ color: GOLD, emissive: 0xd99122, emissiveIntensity: 2, metalness: 0.7, roughness: 0.16, clearcoat: 1 }),
  )
  star.add(starMesh)
  const starGlow = new THREE.PointLight(0xffcf6c, 28, 5)
  starGlow.position.y = TREE_HEIGHT + 0.45
  rotatingGroup.add(starGlow)
  rotatingGroup.add(star)

  const treeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.65, 0.14, 48),
    new THREE.MeshStandardMaterial({ color: 0x433226, roughness: 0.84 }),
  )
  treeBase.position.y = 0.04
  treeBase.receiveShadow = true
  rotatingGroup.add(treeBase)

  return { rotatingGroup, ornaments, bulbs, star, garland }
}

function createGift(scene: THREE.Scene, x: number, z: number, size: number, color: number, angle: number): void {
  const gift = new THREE.Group()
  gift.position.set(x, size * 0.48, z)
  gift.rotation.y = angle
  const boxMaterial = new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0.18, clearcoat: 0.8 })
  const ribbonMaterial = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.65, roughness: 0.25, emissive: GOLD, emissiveIntensity: 0.12 })
  addBox(gift, [size, size * 0.86, size * 0.8], [0, 0, 0], boxMaterial)
  addBox(gift, [size * 1.03, size * 0.12, size * 0.83], [0, size * 0.49, 0], ribbonMaterial)
  addBox(gift, [size * 0.13, size * 0.91, size * 0.84], [0, size * 0.01, 0], ribbonMaterial)
  addBox(gift, [size * 1.01, size * 0.88, size * 0.13], [0, 0, 0], ribbonMaterial)
  const bowLeft = new THREE.Mesh(new THREE.TorusGeometry(size * 0.18, size * 0.035, 8, 16, Math.PI * 1.7), ribbonMaterial)
  bowLeft.position.set(-size * 0.13, size * 0.58, 0)
  bowLeft.rotation.z = Math.PI
  const bowRight = bowLeft.clone()
  bowRight.position.x = size * 0.13
  bowRight.rotation.z = 0
  gift.add(bowLeft, bowRight)
  scene.add(gift)
}

function createRoom(scene: THREE.Scene): { fire: THREE.Group; fireLight: THREE.PointLight } {
  const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x202c2b, roughness: 0.94 })
  const trimMaterial = new THREE.MeshStandardMaterial({ color: 0x65462f, roughness: 0.55 })
  const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x503a2a, roughness: 0.54 })
  const floorTexture = makeNoiseTexture()
  floorTexture.repeat.set(8, 4)
  floorMaterial.map = floorTexture

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 15), floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -0.04, -1.7)
  floor.receiveShadow = true
  scene.add(floor)
  addBox(scene, [18, 8, 0.35], [0, 4, -7.3], wallMaterial, false)
  addBox(scene, [0.35, 8, 15], [-8.9, 4, -1.7], wallMaterial, false)
  addBox(scene, [0.35, 8, 15], [8.9, 4, -1.7], wallMaterial, false)

  for (let index = 0; index < 10; index += 1) {
    const plank = addBox(scene, [1.76, 0.035, 0.11], [-8 + index * 1.78, 0.005, -1.7], trimMaterial, false)
    plank.receiveShadow = true
  }

  const fireplaceX = 3.2
  const fireplace = new THREE.Group()
  fireplace.position.set(fireplaceX, 0, -6.95)
  scene.add(fireplace)
  const stone = new THREE.MeshStandardMaterial({ color: 0x343b37, roughness: 0.87 })
  addBox(fireplace, [2.7, 2.45, 0.38], [0, 1.2, 0], stone)
  addBox(fireplace, [1.45, 1.65, 0.44], [0, 0.78, 0.2], new THREE.MeshStandardMaterial({ color: 0x100e0d, roughness: 1 }), false)
  addBox(fireplace, [3.05, 0.18, 0.62], [0, 2.43, 0.08], trimMaterial)
  addBox(fireplace, [2.1, 0.16, 0.58], [0, 0.14, 0.12], trimMaterial)

  const fire = new THREE.Group()
  fire.position.set(0, 0.25, 0.45)
  fireplace.add(fire)
  const flames = [0xff4c12, 0xff8a26, 0xffd26f]
  for (let index = 0; index < 6; index += 1) {
    const flameMaterial = new THREE.MeshBasicMaterial({ color: flames[index % flames.length], transparent: true, opacity: 0.82 })
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.13 + Math.random() * 0.1, 0.62 + Math.random() * 0.36, 9), flameMaterial)
    flame.position.set((Math.random() - 0.5) * 0.85, 0.3 + Math.random() * 0.15, (Math.random() - 0.5) * 0.12)
    flame.rotation.z = (Math.random() - 0.5) * 0.55
    flame.userData.flicker = Math.random() * Math.PI * 2
    fire.add(flame)
  }
  const logMaterial = new THREE.MeshStandardMaterial({ color: 0x38241b, roughness: 0.92 })
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.9, 8), logMaterial)
  log.position.set(0, 0.08, 0.03)
  log.rotation.z = Math.PI / 2
  fire.add(log)
  const fireLight = new THREE.PointLight(0xff7936, 16, 8, 1.5)
  fireLight.position.set(fireplaceX, 1.15, -6.05)
  scene.add(fireLight)

  const wreath = new THREE.Group()
  wreath.position.set(fireplaceX, 3.4, -6.66)
  scene.add(wreath)
  const wreathBase = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.075, 12, 40),
    new THREE.MeshStandardMaterial({ color: 0x17402b, roughness: 0.85 }),
  )
  wreath.add(wreathBase)
  for (let index = 0; index < 24; index += 1) {
    const angle = index * Math.PI * 2 / 24
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 9, 7),
      new THREE.MeshStandardMaterial({ color: index % 2 ? 0x2d6842 : 0x39754b, roughness: 0.86 }),
    )
    leaf.position.set(Math.cos(angle) * 0.43, Math.sin(angle) * 0.43, 0.05)
    leaf.scale.set(0.55, 1.45, 0.48)
    leaf.rotation.z = angle
    wreath.add(leaf)
  }
  const berryMaterial = new THREE.MeshPhysicalMaterial({ color: 0xa62731, roughness: 0.2, clearcoat: 1 })
  for (const [x, y] of [[-0.18, 0.4], [0.02, 0.48], [0.18, 0.36], [0.29, -0.22], [-0.3, -0.2]] as const) {
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), berryMaterial)
    berry.position.set(x, y, 0.13)
    wreath.add(berry)
  }
  const bowMaterial = new THREE.MeshPhysicalMaterial({ color: 0x9c2731, roughness: 0.27, metalness: 0.08, clearcoat: 0.8 })
  const bowLeft = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 18, Math.PI * 1.75), bowMaterial)
  bowLeft.position.set(-0.1, -0.47, 0.09)
  bowLeft.rotation.z = Math.PI
  const bowRight = bowLeft.clone()
  bowRight.position.x = 0.1
  bowRight.rotation.z = 0
  wreath.add(bowLeft, bowRight)

  for (const x of [-5.4, 5.7]) {
    const windowGroup = new THREE.Group()
    windowGroup.position.set(x, 4.1, -7.08)
    scene.add(windowGroup)
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.8),
      new THREE.MeshBasicMaterial({ color: 0x203b5a }),
    )
    windowGroup.add(pane)
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.05, 2.65),
      new THREE.MeshBasicMaterial({ color: 0x6786a2, transparent: true, opacity: 0.12 }),
    )
    glow.position.z = 0.01
    windowGroup.add(glow)
    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x67482f, roughness: 0.55 })
    for (const side of [-1, 1]) addBox(windowGroup, [0.11, 2.95, 0.13], [side * 1.14, 0, 0.07], frameMaterial)
    for (const side of [-1, 1]) addBox(windowGroup, [2.35, 0.11, 0.13], [0, side * 1.45, 0.07], frameMaterial)
    addBox(windowGroup, [0.07, 2.7, 0.13], [0, 0, 0.08], frameMaterial)
    addBox(windowGroup, [2.2, 0.07, 0.13], [0, 0, 0.08], frameMaterial)
    for (let starIndex = 0; starIndex < 20; starIndex += 1) {
      const star = new THREE.Mesh(
        new THREE.SphereGeometry(0.012 + Math.random() * 0.018, 6, 5),
        new THREE.MeshBasicMaterial({ color: 0xf2e5c4 }),
      )
      star.position.set((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2.5, 0.04)
      windowGroup.add(star)
    }
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xd9e4ed }),
    )
    moon.position.set(-0.56, 0.72, 0.05)
    windowGroup.add(moon)
  }

  const lanternMaterial = new THREE.MeshStandardMaterial({ color: 0x171b18, metalness: 0.75, roughness: 0.3 })
  const glassMaterial = new THREE.MeshPhysicalMaterial({ color: 0xe8a451, emissive: 0xff951f, emissiveIntensity: 1.4, transparent: true, opacity: 0.72, roughness: 0.18 })
  for (const [x, z] of [[-3.5, 1.5], [2.7, 1.9]] as const) {
    const lantern = new THREE.Group()
    lantern.position.set(x, 0.18, z)
    addBox(lantern, [0.36, 0.08, 0.36], [0, 0, 0], lanternMaterial)
    addBox(lantern, [0.3, 0.42, 0.3], [0, 0.24, 0], glassMaterial, false, false)
    addBox(lantern, [0.36, 0.07, 0.36], [0, 0.47, 0], lanternMaterial)
    const lanternGlow = new THREE.PointLight(0xffa54a, 1.8, 3)
    lanternGlow.position.y = 0.36
    lantern.add(lanternGlow)
    scene.add(lantern)
  }

  for (let index = 0; index < 5; index += 1) {
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.075, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: index % 2 ? 0xb9a884 : 0xf0dfbb, roughness: 0.72 }),
    )
    candle.position.set(1.9 + index * 0.16, 2.73, -6.4)
    scene.add(candle)
  }

  return { fire, fireLight }
}

function makeBurst(scene: THREE.Scene, bursts: FireworkBurst[]): void {
  const count = 220
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new THREE.Color()
  const baseHue = Math.random()
  const velocities: THREE.Vector3[] = []
  const center = new THREE.Vector3((Math.random() - 0.5) * 7, 3.8 + Math.random() * 2.8, -5.7)
  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = center.x
    positions[index * 3 + 1] = center.y
    positions[index * 3 + 2] = center.z
    const direction = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 0.5 + 0.2).normalize()
    velocities.push(direction.multiplyScalar(1.2 + Math.random() * 3))
    color.setHSL((baseHue + Math.random() * 0.18) % 1, 0.92, 0.55 + Math.random() * 0.25)
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const material = new THREE.PointsMaterial({
    size: 0.085,
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  })
  const points = new THREE.Points(geometry, material)
  scene.add(points)
  bursts.push({ points, velocities, age: 0, lifetime: 2.1 })
}

type ChristmasExperienceProps = {
  background?: boolean
}

function ChristmasExperience({ background = false }: ChristmasExperienceProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const musicRef = useRef<HTMLAudioElement>(null)
  const triggerFireworksRef = useRef<() => void>(() => undefined)
  const settingsRef = useRef<SceneSettings>({ lightsOn: true, snowOn: true, fireOn: true })
  const zoomRef = useRef(1)
  const [lightsOn, setLightsOn] = useState(true)
  const [snowOn, setSnowOn] = useState(true)
  const [fireOn, setFireOn] = useState(true)
  const [musicOn, setMusicOn] = useState(false)
  const [controlsOpen, setControlsOpen] = useState(false)
  const [zoom, setZoom] = useState(1)

  const toggleLights = useCallback(() => {
    settingsRef.current.lightsOn = !settingsRef.current.lightsOn
    setLightsOn(settingsRef.current.lightsOn)
  }, [])
  const toggleSnow = useCallback(() => {
    settingsRef.current.snowOn = !settingsRef.current.snowOn
    setSnowOn(settingsRef.current.snowOn)
  }, [])
  const toggleFire = useCallback(() => {
    settingsRef.current.fireOn = !settingsRef.current.fireOn
    setFireOn(settingsRef.current.fireOn)
  }, [])
  const toggleMusic = useCallback(async () => {
    const audio = musicRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      setMusicOn(false)
      return
    }
    try {
      await audio.play()
      setMusicOn(true)
    } catch (error) {
      console.error('Unable to play Christmas music.', error)
    }
  }, [])
  const updateZoom = useCallback((amount: number) => {
    setZoom((current) => {
      const next = THREE.MathUtils.clamp(current + amount, 0.72, 1.42)
      zoomRef.current = next
      return next
    })
  }, [])

  useEffect(() => {
    const mount = viewportRef.current
    if (!mount) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: background })
    } catch (error) {
      console.error('WebGL is unavailable for the Christmas scene.', error)
      mount.dataset.webglError = 'true'
      return
    }

    const scene = new THREE.Scene()
    scene.background = background ? null : new THREE.Color(0x101923)
    scene.fog = background ? null : new THREE.FogExp2(0x18202a, 0.019)
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 90)
    camera.position.set(0, 4.1, 12.7)
    const cameraTarget = new THREE.Vector3(0, 2.35, -0.3)
    camera.lookAt(cameraTarget)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 700 ? 1.35 : 1.75))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    mount.appendChild(renderer.domElement)
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Christmas living room. Drag to rotate the scene.')
    renderer.domElement.tabIndex = 0

    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnvironment = new RoomEnvironment()
    scene.environment = pmrem.fromScene(roomEnvironment, 0.04).texture
    pmrem.dispose()

    const ambient = new THREE.HemisphereLight(0xc8d7e9, 0x211c17, 1.05)
    scene.add(ambient)
    const moonlight = new THREE.DirectionalLight(0x9ab8e0, 2.1)
    moonlight.position.set(-5, 8, -3)
    moonlight.castShadow = true
    moonlight.shadow.mapSize.set(window.innerWidth < 700 ? 1024 : 2048, window.innerWidth < 700 ? 1024 : 2048)
    moonlight.shadow.camera.left = -9
    moonlight.shadow.camera.right = 9
    moonlight.shadow.camera.top = 10
    moonlight.shadow.camera.bottom = -3
    moonlight.shadow.bias = -0.00015
    scene.add(moonlight)
    const warmFill = new THREE.PointLight(0xffc878, 28, 13, 1.8)
    warmFill.position.set(-2.2, 4.3, 3.2)
    scene.add(warmFill)

    const { fire, fireLight } = createRoom(scene)
    const { rotatingGroup: tree, ornaments, bulbs, star, garland } = createTree(scene)
    createGift(scene, -2.9, 1.05, 0.8, 0x8e2630, 0.12)
    createGift(scene, -0.35, 1.3, 0.64, 0x214e3b, -0.28)
    createGift(scene, -2.15, 2.0, 0.48, 0xb88a48, 0.4)
    createGift(scene, -0.65, 2.0, 0.42, 0x9c3540, -0.3)

    const snowCount = window.innerWidth < 700 ? 600 : 1350
    const snowPositions = new Float32Array(snowCount * 3)
    const snowSpeeds = new Float32Array(snowCount)
    for (let index = 0; index < snowCount; index += 1) {
      snowPositions[index * 3] = (Math.random() - 0.5) * 18
      snowPositions[index * 3 + 1] = Math.random() * 10
      snowPositions[index * 3 + 2] = (Math.random() - 0.5) * 17
      snowSpeeds[index] = 0.4 + Math.random() * 0.8
    }
    const snowGeometry = new THREE.BufferGeometry()
    snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3))
    const snowMaterial = new THREE.PointsMaterial({
      color: 0xf7f5ef,
      map: createSnowTexture(),
      size: window.innerWidth < 700 ? 0.12 : 0.16,
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
    const snow = new THREE.Points(snowGeometry, snowMaterial)
    scene.add(snow)

    const sparkleCount = 100
    const sparklePositions = new Float32Array(sparkleCount * 3)
    for (let index = 0; index < sparkleCount; index += 1) {
      sparklePositions[index * 3] = (Math.random() - 0.5) * 12
      sparklePositions[index * 3 + 1] = 0.4 + Math.random() * 6
      sparklePositions[index * 3 + 2] = (Math.random() - 0.5) * 8
    }
    const sparkleGeometry = new THREE.BufferGeometry()
    sparkleGeometry.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3))
    const sparkleMaterial = new THREE.PointsMaterial({
      color: 0xffd77e,
      size: 0.045,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const sparkles = new THREE.Points(sparkleGeometry, sparkleMaterial)
    scene.add(sparkles)

    const bursts: FireworkBurst[] = []
    triggerFireworksRef.current = () => makeBurst(scene, bursts)
    let nextAutoFirework = 17 + Math.random() * 12
    const timer = new THREE.Timer()
    timer.connect(document)
    let frameId = 0
    const resizeObserver = new ResizeObserver(() => {
      const width = mount.clientWidth
      const height = mount.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    })
    resizeObserver.observe(mount)

    let pointerDown = false
    let pointerX = 0
    let pointerY = 0
    let targetRotation = 0
    let targetTilt = 0
    const onPointerDown = (event: PointerEvent) => {
      pointerDown = true
      pointerX = event.clientX
      pointerY = event.clientY
      renderer.domElement.setPointerCapture(event.pointerId)
    }
    const onBackgroundPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest(
        'a, button, input, textarea, select, [contenteditable="true"], p, h1, h2, h3, h4, li, span, small, strong, em, td, th',
      )) return
      pointerDown = true
      pointerX = event.clientX
      pointerY = event.clientY
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!pointerDown) return
      targetRotation += (event.clientX - pointerX) * 0.006
      targetTilt = THREE.MathUtils.clamp(targetTilt + (event.clientY - pointerY) * 0.002, -0.08, 0.08)
      pointerX = event.clientX
      pointerY = event.clientY
    }
    const endPointer = (event: PointerEvent) => {
      pointerDown = false
      if (renderer.domElement.hasPointerCapture(event.pointerId)) renderer.domElement.releasePointerCapture(event.pointerId)
    }
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      updateZoom(event.deltaY > 0 ? -0.035 : 0.035)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') targetRotation -= 0.18
      if (event.key === 'ArrowRight') targetRotation += 0.18
      if (event.key === 'ArrowUp') targetTilt = THREE.MathUtils.clamp(targetTilt - 0.025, -0.08, 0.08)
      if (event.key === 'ArrowDown') targetTilt = THREE.MathUtils.clamp(targetTilt + 0.025, -0.08, 0.08)
    }
    if (background) {
      window.addEventListener('pointerdown', onBackgroundPointerDown)
      window.addEventListener('pointermove', onPointerMove)
      window.addEventListener('pointerup', endPointer)
      window.addEventListener('pointercancel', endPointer)
    } else {
      renderer.domElement.addEventListener('pointerdown', onPointerDown)
      renderer.domElement.addEventListener('pointermove', onPointerMove)
      renderer.domElement.addEventListener('pointerup', endPointer)
      renderer.domElement.addEventListener('pointercancel', endPointer)
    }
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false })
    renderer.domElement.addEventListener('keydown', onKeyDown)

    const animate = () => {
      frameId = window.requestAnimationFrame(animate)
      timer.update()
      const delta = Math.min(timer.getDelta(), 0.04)
      const elapsed = timer.getElapsed()
      const settings = settingsRef.current
      tree.rotation.y += (targetRotation - tree.rotation.y) * 0.045
      tree.rotation.z += (targetTilt - tree.rotation.z) * 0.035
      if (!pointerDown) targetRotation += 0.0004
      ornaments.forEach((ornament) => {
        ornament.rotation.y += ornament.userData.spin * delta
        ornament.rotation.x = Math.sin(elapsed * 0.8 + ornament.position.y) * 0.045
      })
      star.rotation.y = Math.sin(elapsed * 0.35) * 0.12
      garland.rotation.y = Math.sin(elapsed * 0.55) * 0.018
      bulbs.forEach(({ material, phase, hue }, index) => {
        const flicker = 0.66 + 0.34 * (0.5 + 0.5 * Math.sin(elapsed * (2.1 + (index % 5) * 0.3) + phase))
        material.emissiveIntensity = settings.lightsOn ? flicker * 2.8 : 0.04
        material.color.setHex(settings.lightsOn ? [0xffe6a3, 0xff4b37, 0x45d69a, 0x6bbaff][hue] : 0x344036)
      })

      const positions = snowGeometry.attributes.position as THREE.BufferAttribute
      for (let index = 0; index < snowCount; index += 1) {
        const yIndex = index * 3 + 1
        if (settings.snowOn) {
          positions.array[yIndex] -= snowSpeeds[index] * delta * 0.75
          positions.array[index * 3] += Math.sin(elapsed * 0.5 + index) * delta * 0.11
          if (positions.array[yIndex] < -0.5) {
            positions.array[yIndex] = 9.5
            positions.array[index * 3] = (Math.random() - 0.5) * 18
          }
        }
      }
      positions.needsUpdate = true
      snow.visible = settings.snowOn
      sparkles.rotation.y = elapsed * 0.025
      sparklesMaterialUpdate(sparkleMaterial, elapsed)
      if (elapsed >= nextAutoFirework) {
        makeBurst(scene, bursts)
        nextAutoFirework = elapsed + 24 + Math.random() * 18
      }
      fire.visible = settings.fireOn
      fireLight.intensity = settings.fireOn ? 14 + Math.sin(elapsed * 13) * 2 + Math.random() * 2 : 0
      fire.children.forEach((flame) => {
        if (flame instanceof THREE.Mesh && flame.userData.flicker !== undefined) {
          const wave = Math.sin(elapsed * 8 + flame.userData.flicker)
          flame.scale.set(0.92 + wave * 0.18, 0.78 + Math.sin(elapsed * 11 + flame.userData.flicker) * 0.32, 0.9)
          flame.rotation.z = wave * 0.18
        }
      })
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 12.7 / zoomRef.current, 3, delta)
      camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, 3, delta)
      camera.lookAt(cameraTarget)

      for (let index = bursts.length - 1; index >= 0; index -= 1) {
        const burst = bursts[index]
        burst.age += delta
        const attr = burst.points.geometry.attributes.position as THREE.BufferAttribute
        for (let particle = 0; particle < burst.velocities.length; particle += 1) {
          const velocity = burst.velocities[particle]
          const offset = particle * 3
          attr.array[offset] += velocity.x * delta
          attr.array[offset + 1] += velocity.y * delta
          attr.array[offset + 2] += velocity.z * delta
          velocity.y -= delta * 1.5
        }
        attr.needsUpdate = true
        burst.points.material.opacity = Math.max(0, 1 - burst.age / burst.lifetime)
        if (burst.age >= burst.lifetime) {
          scene.remove(burst.points)
          burst.points.geometry.dispose()
          burst.points.material.dispose()
          bursts.splice(index, 1)
        }
      }
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(frameId)
      timer.dispose()
      resizeObserver.disconnect()
      if (background) {
        window.removeEventListener('pointerdown', onBackgroundPointerDown)
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerup', endPointer)
        window.removeEventListener('pointercancel', endPointer)
      } else {
        renderer.domElement.removeEventListener('pointerdown', onPointerDown)
        renderer.domElement.removeEventListener('pointermove', onPointerMove)
        renderer.domElement.removeEventListener('pointerup', endPointer)
        renderer.domElement.removeEventListener('pointercancel', endPointer)
      }
      renderer.domElement.removeEventListener('wheel', onWheel)
      renderer.domElement.removeEventListener('keydown', onKeyDown)
      triggerFireworksRef.current = () => undefined
      bursts.forEach(({ points }) => {
        points.geometry.dispose()
        points.material.dispose()
      })
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => {
            if ('map' in material && material.map) material.map.dispose()
            material.dispose()
          })
        }
      })
      scene.environment?.dispose()
      renderer.dispose()
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
    }
  }, [background, updateZoom])

  return (
    <div
      className={`christmas-experience${background ? ' page-background' : ''}`}
      role="region"
      aria-label="Interactive Christmas living room background"
    >
      <audio ref={musicRef} src={christmasMusic} loop preload="none" />
      <div className="scene-viewport" ref={viewportRef} />
      <div className="scene-vignette" aria-hidden="true" />
      <header className="scene-header">
        <div className="scene-brand"><span className="brand-mark"><TreePine size={18} /></span><span>NOEL <i>·</i> 2026</span></div>
        <div className="scene-location"><span /> A winter evening at home</div>
        <button className={`scene-icon-button ${musicOn ? 'is-active' : ''}`} onClick={toggleMusic} aria-label={musicOn ? 'Pause Christmas music' : 'Play Christmas music'}>
          {musicOn ? <Volume2 size={17} /> : <Music2 size={17} />}
        </button>
      </header>
      <section className="scene-copy">
        <p className="scene-eyebrow"><span /> A little Christmas magic</p>
        <h1>Home for<br /><em>the holidays.</em></h1>
        <p className="scene-intro">A quiet winter night, a fire glowing, and the tree dressed for Christmas.</p>
        <div className="scene-divider"><span /><i>✦</i><span /></div>
        <p className="scene-hint"><RotateCcw size={14} /> Drag or use arrow keys</p>
      </section>
      {(!background || controlsOpen) && (
        <>
          <div className="scene-controls" aria-label="Christmas scene controls">
            <button className={`scene-control ${lightsOn ? 'is-active' : ''}`} onClick={toggleLights} aria-pressed={lightsOn}>
              <Sparkles size={17} /><span>Tree lights</span><i className="control-state">{lightsOn ? 'ON' : 'OFF'}</i>
            </button>
            <button className={`scene-control ${snowOn ? 'is-active' : ''}`} onClick={toggleSnow} aria-pressed={snowOn}>
              <Snowflake size={17} /><span>Snowfall</span><i className="control-state">{snowOn ? 'ON' : 'OFF'}</i>
            </button>
            <button className="scene-control" onClick={() => triggerFireworksRef.current()}>
              <Sparkles size={17} /><span>Fireworks</span><i className="control-action">BURST</i>
            </button>
            <button className={`scene-control ${fireOn ? 'is-active' : ''}`} onClick={toggleFire} aria-pressed={fireOn}>
              <Flame size={17} /><span>Fireplace</span><i className="control-state">{fireOn ? 'ON' : 'OFF'}</i>
            </button>
            <button className={`scene-control ${musicOn ? 'is-active' : ''}`} onClick={toggleMusic} aria-pressed={musicOn}>
              {musicOn ? <Volume2 size={17} /> : <Music2 size={17} />}
              <span>Music</span><i className="control-state">{musicOn ? 'ON' : 'OFF'}</i>
            </button>
            <div className="scene-zoom" aria-label="Zoom controls">
              <button onClick={() => updateZoom(-0.08)} aria-label="Zoom out"><Minus size={16} /></button>
              <span>{Math.round(zoom * 100)}%</span>
              <button onClick={() => updateZoom(0.08)} aria-label="Zoom in"><Plus size={16} /></button>
            </div>
          </div>
        </>
      )}
      {background && (
        <button
          className="scene-controls-toggle"
          onClick={() => setControlsOpen((current) => !current)}
          aria-label={controlsOpen ? 'Close Christmas scene controls' : 'Open Christmas scene controls'}
          aria-expanded={controlsOpen}
          title="Christmas scene controls"
        >
          <TreePine size={19} />
        </button>
      )}
      <div className="scene-signature"><span>SEASON OF</span><strong>WONDER</strong><i>✦</i></div>
      <div className="scene-credit"><span /> SOUND ON FOR A LITTLE MORE MAGIC</div>
      <div className="scene-fallback" aria-hidden="true">
        <Maximize2 size={22} />
        <p>This experience needs WebGL. Try a modern browser with hardware acceleration enabled.</p>
      </div>
    </div>
  )
}

function sparklesMaterialUpdate(material: THREE.PointsMaterial, elapsed: number): void {
  material.opacity = 0.42 + Math.sin(elapsed * 1.4) * 0.22
}

export default ChristmasExperience
