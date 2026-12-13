import * as THREE from 'three'

function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function halo(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

// A cylindrical panorama keeps the moon round near the skyline.
function twilight(random) {
  return paint(3072, 600, (c, w, h) => {
    const sky = c.createLinearGradient(0, 220, 0, 323)
    for (const [stop, color] of [
      [0, '#060d29'],
      [0.24, '#0c1846'],
      [0.46, '#232e74'],
      [0.6, '#67519d'],
      [0.71, '#de7ba3'],
      [0.78, '#ffb48e'],
      [0.85, '#ef8a96'],
      [1, '#674680'],
    ])
      sky.addColorStop(stop, color)
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 2700; i++) {
      const x = random() * w,
        y = 80 + random() * 210
      c.globalAlpha = 0.25 + random() * 0.72
      c.fillStyle = '#ffe9db'
      c.fillRect(x, y, 1, 1)
      if (i % 15 === 0) halo(c, x + 0.5, y + 0.5, 3, '#b5ebffbd')
    }
    for (let i = 0; i < 100; i++) {
      c.globalAlpha = 0.16
      const x = random() * w,
        y = 272 + random() * 38
      c.fillStyle = i % 2 ? '#fdb2b6' : '#704372'
      c.beginPath()
      c.ellipse(x, y, random() * 51 + 3, random() * 1.7 + 0.3, -0.03, 0, Math.PI * 2)
      c.fill()
    }
    c.globalAlpha = 1
    const x = w / 2 + 74,
      y = h / 2 - 19
    halo(c, x, y, 55, '#ff9b7790')
    halo(c, x, y, 22, '#ffdccfad')
    c.fillStyle = '#fff4d9'
    c.beginPath()
    c.arc(x, y, 8, 0, Math.PI * 2)
    c.fill()
    // Two distant silhouettes share the sky atlas to avoid extra geometry.
    for (let layer = 0; layer < 2; layer++) {
      for (let left = 0; left < w;) {
        const width = 4 + Math.floor(random() * 13)
        const top = 300 + layer * 7 + Math.floor(random() * 13)
        c.fillStyle = layer ? '#83507d' : '#ba6e8d'
        c.fillRect(left, top, width, 54)
        if (random() < 0.5) c.fillRect(left + width * 0.24, top - 2, width * 0.52, 3)
        if (random() < 0.18) c.fillRect(left + width * 0.48, top - 5, 1, 6)
        c.fillStyle = '#ffcb9c9c'
        for (let i = 0; i < 5; i++)
          c.fillRect(left + Math.floor(random() * width), top + 2 + Math.floor(random() * 16), 1, 1)
        left += width
      }
    }
  })
}

function billboard(c, w, h) {
  c.fillStyle = '#1b1225'
  c.fillRect(0, 0, w, h)
  halo(c, 180, 210, 520, '#bd3325aa')
  halo(c, 860, 400, 480, '#e351212e')
  c.lineCap = c.lineJoin = 'round'
  c.strokeStyle = '#ff7841'
  c.shadowColor = '#ff4315'
  c.shadowBlur = 22
  c.lineWidth = 7
  c.beginPath()
  c.roundRect(24, 24, w - 48, h - 48, 26)
  c.stroke()
  c.save()
  c.translate(239, 254)
  c.rotate(-0.11)
  const line = (path, color) => {
    c.strokeStyle = color
    c.lineWidth = 17
    c.stroke(new Path2D(path))
  }
  line('M-144 -40 C-131 -192 128 -192 144 -40 Z', '#ffd174')
  line('M-145 76 H145 Q141 133 90 133 H-90 Q-141 133 -145 76Z', '#ffd174')
  line('M-146 -4 Q-116 -26 -92 -4 T-40 -4 T12 -4 T64 -4 T116 -4 Q132 -18 146 -4', '#b9f08a')
  line('M-145 37 H-46 L-17 55 L17 37 H145', '#ff6c48')
  line('M-65 -86 l4 -4 M-6 -109 l5 3 M53 -91 l4 4', '#fff0bc')
  c.restore()
  c.save()
  c.translate(438, 243)
  c.transform(1, 0, -0.09, 1, 0, 0)
  c.font = '900 154px Arial, sans-serif'
  c.fillStyle = '#fff2d6'
  c.fillText('BURGER', 0, 0, 501)
  c.fillStyle = '#ff9d55'
  c.fillText('LAB', 0, 147)
  c.fillRect(345, 71, 160, 11)
  c.fillRect(345, 101, 160, 11)
  c.fillRect(345, 131, 160, 11)
  c.restore()
  c.shadowBlur = 0
  c.fillStyle = '#00000012'
  for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1)
}

function glass(random, near) {
  const texture = paint(512, 1024, (c, w, h) => {
    c.fillStyle = near ? '#111830' : '#25294a'
    c.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 16) {
      c.fillStyle = near ? '#33415e' : '#45496b'
      c.fillRect(0, y, w, 1)
      const lit = random() * 0.48 + 0.04
      let warm = false
      for (let x = 0; x < w; x += 16) {
        if (random() < 0.28) warm = random() > 0.58
        c.fillStyle = near ? '#202d4d' : '#33365a'
        c.fillRect(x + 1, y + 2, 14, 11)
        if (random() > lit) continue
        const color = warm ? '#ffca87' : '#89c8ff'
        c.fillStyle = color
        c.globalAlpha = random() * 0.76 + 0.22
        c.fillRect(x + 2, y + 2, 12, random() > 0.25 ? 9 : 5)
        c.fillStyle = '#fff2e1'
        c.fillRect(x + 2, y + 2, 12, 1)
        if (random() < 0.5) {
          c.fillStyle = '#15234e'
          c.fillRect(x + 7, y + 2, 1, 10)
        }
        c.globalAlpha = 1
      }
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

// Pack facade quads into one mesh per atlas, with real-world window spacing.
function walls(group, map) {
  const positions = [],
    coordinates = [],
    colors = [],
    indices = []
  function face(a, b, y0, y1, shade, offset, unit) {
    const base = positions.length / 3,
      [x, z] = a,
      [u, v] = b
    const s = offset + Math.hypot(u - x, v - z) / (32 * unit),
      t = (y1 - y0) / (64 * unit)
    positions.push(x, y0, z, u, y0, v, u, y1, v, x, y1, z)
    coordinates.push(offset, 0, s, 0, s, t, offset, t)
    for (const light of [0.26, 0.26, 1, 1])
      colors.push(shade * light, shade * light, shade * (light + 0.06))
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  function finish() {
    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(coordinates, 2))
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geom.setIndex(indices)
    group.add(new THREE.Mesh(geom, new THREE.MeshBasicMaterial({ map, vertexColors: true })))
  }
  return { face, finish }
}

export function createCity(scene, menuTexture) {
  let seed = 814
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const city = new THREE.Group()
  city.name = 'Skyline'
  scene.add(city)
  function add(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial(material))
    mesh.position.set(x, y, z)
    city.add(mesh)
    return mesh
  }
  const sky = twilight(random)
  add(
    new THREE.CylinderGeometry(95, 95, 116.6, 128, 1, true),
    { map: sky, side: THREE.BackSide },
    0,
    4.1,
    0,
  )
  const blocks = [],
    lamps = [],
    beacons = []
  const box = (x, y, z, w, h, d, color) => blocks.push([x, y, z, w, h, d, color])
  const glow = (x, y, z, r, color) => lamps.push([x, y, z, r, r, 1, color])
  const near = walls(city, glass(random, true)),
    far = walls(city, glass(random, false))
  function tower(x, z, w, d, top, accent, spire = false) {
    const distance = Math.hypot(x, z)
    const close = distance < 24
    const facade = close ? near : far
    const unit = close ? 0.245 : 0.32
    const shade = 0.6 + random() * 0.46
    const l = x - w / 2,
      r = x + w / 2,
      f = z + d / 2,
      b = z - d / 2
    const corners = [
      [l, f],
      [r, f],
      [r, b],
      [l, b],
    ]
    for (let j = 0; j < 4; j++)
      facade.face(corners[j], corners[(j + 1) % 4], -9, top, shade * (j % 2 ? 0.46 : 1), random(), unit)
    const dark = close ? '#192039' : '#433654'
    box(x, top, z, w + 0.07, 0.14, d + 0.07, dark)
    if (random() < 0.75) box(x, top + 0.18, z, w * 0.63, 0.33, d * 0.6, dark)
    if (accent) {
      box(x, top - 0.1, z, w + 0.1, 0.055, d + 0.1, accent)
      const off = random() > 0.5 ? l : r
      box(off, top - 1.6, f, 0.064, 3.2, 0.06, accent)
      glow(off, top - 0.1, f + 0.04, 0.98, accent)
      if (random() > 0.6) box(x, top - 0.36, z, w + 0.1, 0.033, d + 0.1, accent)
    }
    if (spire) {
      const high = 0.6 + random() * 1.65
      box(x, top + high / 2, z, 0.05, high, 0.05, dark)
      beacons.push([x, top + high, z, 0.13, 0.13, 0.13, '#ff5044'])
      glow(x, top + high, z, 0.85, '#ff332f')
    }
  }
  const neon = ['#ff6297', '#64eeff', '#ff9970', '#8c80ff', '#56aaff']
  // Leave the notch above the restaurant open to the distant horizon.
  for (const z of [-55, -42, -31, -22, -15]) {
    const span = Math.abs(z) * 0.86 + 10
    for (let left = -span; left < span;) {
      const w = 1.6 + random() * 3.1,
        x = left + w / 2
      left += w + 0.24 + random() * 0.8
      const gap = Math.abs(x) < 4.4 || Math.abs(x / (8.5 - z) + 0.13) < 0.068
      if (z === -15 && Math.abs(x) < 6) continue
      const top = gap ? random() * 2.9 - 0.5 : random() * 7.8 - 0.7
      tower(
        x,
        z + random(),
        w,
        2.4 + random() * 1.6,
        top,
        random() < 0.45 ? neon[Math.floor(random() * neon.length)] : null,
        !gap && random() < 0.38,
      )
    }
  }
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 9; i++) {
        const z = 1 + i * 5.7
        tower(
          side * (10.5 + row * 7 + random()),
          z,
          3.4 + random(),
          3.4,
          1 + random() * 7,
          random() < 0.6 ? neon[i % 5] : null,
          i % 4 === 0,
        )
      }
    }
  }
  for (let i = -5; i <= 5; i++) tower(i * 4.85, 56, 4.2, 4, random() * 7, neon[(i + 5) % 5])
  tower(-6.48, -11.8, 3.15, 3.5, 2.42, '#e95499')
  tower(6.7, -12.1, 3.25, 4, 4.65, '#53dfdc', true)
  tower(0, -12.3, 5.5, 4, 1.1, '#ffaa64')
  near.finish()
  far.finish()
  box(0, -9, 0, 140, 0.1, 140, '#0a142d')

  function label(name, x, y, z, width, color) {
    const map = paint(512, 128, (c, w, h) => {
      c.font = 'bold 92px Arial'
      c.textAlign = 'center'
      c.fillStyle = color
      c.shadowColor = color
      c.shadowBlur = 18
      c.fillText(name, w / 2, 99, 460)
    })
    add(
      new THREE.PlaneGeometry(width, width / 4),
      { map, transparent: true, depthWrite: false },
      x,
      y,
      z,
    )
  }
  label('A U R A', -6.48, 2.79, -10.04, 2.64, '#ff96cc')
  label('P O I N T', 6.7, 3.92, -10.07, 2.82, '#a5fff2')

  const signGeometry = new THREE.PlaneGeometry(5, 2.5)
  const brand = add(signGeometry, { map: paint(1024, 512, billboard) }, 0, 2.7, -10)
  const screen = add(signGeometry, { map: menuTexture }, 0, 2.7, -10)
  brand.userData.pick = screen.userData.pick = 'city'
  screen.visible = false
  box(0, 2.7, -10.16, 5.18, 2.68, 0.28, '#110f1e')
  box(0, 4.05, -10.12, 5.23, 0.045, 0.3, '#696080')
  box(0, 1.37, -10.12, 5.23, 0.045, 0.31, '#ff7754')
  for (const x of [-1.97, -0.66, 0.66, 1.97]) box(x, 1.21, -10.34, 0.12, 0.58, 0.2, '#252531')
  for (const x of [-2.56, 2.56]) {
    box(x, 2.7, -10, 0.03, 2.54, 0.02, '#ffa17b')
    glow(x, 1.43, -9.95, 1.56, '#ff5222')
    glow(x, 3.97, -9.95, 1.3, '#ff643c')
  }

  // Elevated lanes and a low, open safety rail.
  box(0, -0.53, -7, 84, 0.34, 2.36, '#292d46')
  box(0, -0.81, -7, 84, 0.28, 1.65, '#141c33')
  for (let x = -39; x <= 39; x += 6) {
    box(x, -4.9, -7, 0.64, 8.1, 1.2, '#20243c')
    box(x, -1.03, -7, 1.1, 0.37, 1.53, '#242b45')
  }
  for (let x = -42; x < 42; x += 1.36) {
    box(x, -0.35, -7, 0.65, 0.012, 0.042, '#dcd3b3')
    box(x, -0.25, -5.84, 0.045, 0.23, 0.036, '#566181')
  }
  for (const z of [-8.16, -5.84]) {
    box(0, -0.136, z, 84, 0.032, 0.05, '#7683a2')
    box(0, -0.38, z, 84, 0.085, 0.1, '#505478')
  }
  box(0, -0.55, -5.807, 84, 0.034, 0.032, '#578be9')
  for (let x = -39; x <= 39; x += 4) {
    box(x, -0.55, -5.79, 0.16, 0.063, 0.04, '#abdcff')
    glow(x, -0.55, -5.76, 0.66, '#599aff')
  }

  const cube = new THREE.BoxGeometry(),
    plane = new THREE.PlaneGeometry()
  const solid = new THREE.MeshBasicMaterial()
  const light = new THREE.MeshBasicMaterial({
    map: paint(64, 64, (c) => halo(c, 32, 32, 32, '#FFFFFF91')),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const matrix = new THREE.Matrix4(),
    tint = new THREE.Color()
  function batch(parts, glowing = false, dynamic = false) {
    const mesh = new THREE.InstancedMesh(glowing ? plane : cube, glowing ? light : solid, parts.length)
    parts.forEach(([x, y, z, w, h, d, color], i) => {
      mesh.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, y, z))
      mesh.setColorAt(i, tint.set(color))
    })
    if (dynamic) {
      mesh.frustumCulled = false
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    }
    city.add(mesh)
    return mesh
  }
  batch(blocks)
  batch(lamps, true)
  const signals = batch(beacons)
  signals.material = solid.clone()
  const cars = [],
    headlights = []
  const paints = ['#d7e5ef', '#6097c4', '#f77854', '#3b426a', '#edb955']
  for (let i = 0; i < 14; i++) {
    const dir = i % 2 ? 1 : -1,
      z = -7 + dir * 0.54
    const color = paints[i % 5]
    const cab = (a, y, w, h, d, c) => cars.push([a, y, z, w, h, d, c, i])
    cab(0, -0.258, 0.83, 0.17, 0.35, color)
    cab(-dir * 0.032, -0.12, 0.47, 0.13, 0.31, '#192641')
    cab(-dir * 0.032, -0.047, 0.41, 0.035, 0.32, color)
    for (const side of [-1, 1]) {
      const lamp = dir === side ? '#ffedb9' : '#ff343f'
      cab(side * 0.24, -0.31, 0.113, 0.11, 0.375, '#101425')
      cab(side * 0.403, -0.22, 0.056, 0.055, 0.366, lamp)
      headlights.push([side * 0.41, -0.22, z + 0.19, 0.42, 0.25, 1, lamp, i])
    }
  }
  const fleet = batch(cars, false, true),
    beams = batch(headlights, true, true)
  const carX = new Float32Array(14)
  function drive(mesh, parts) {
    const m = mesh.instanceMatrix
    for (let i = 0; i < parts.length; i++) m.array[16 * i + 12] = carX[parts[i][7]] + parts[i][0]
    m.needsUpdate = true
  }
  return function update(t, state) {
    screen.visible = state.phase === 'sent'
    brand.visible = !screen.visible
    signals.material.color.setScalar(0.24 + 0.76 * Math.pow(Math.sin(t * 2.7), 8))
    for (let i = 0; i < 14; i++) {
      const dir = i % 2 ? 1 : -1
      carX[i] = dir * (((i * 3.23 + t * (dir === 1 ? 2.75 : 3.3)) % 45.22) - 22.61)
    }
    drive(fleet, cars)
    drive(beams, headlights)
  }
}
