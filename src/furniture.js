import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

function canvasMap(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'))
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function makeOffice(scene, display) {
  const batches = new Map(),
    moving = []
  const metal = '#2a3151',
    edge = '#596889',
    navy = '#151933',
    black = '#0c1126',
    gold = '#ff994b',
    ice = '#5bffed'
  const mat = new Map()
  function paint(c, lit) {
    const key = c + String(lit)
    if (!mat.has(key))
      mat.set(
        key,
        lit
          ? new T.MeshBasicMaterial({ color: c })
          : new T.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.12 }),
      )
    return mat.get(key)
  }
  // Merge the fixed set by surface finish and hit target; moving lights stay independent.
  function place(geo, x, y, z, c, lit = false, target = '', rx = 0, ry = 0, rz = 0) {
    if (geo.index) {
      const before = geo
      geo = geo.toNonIndexed()
      before.dispose()
    }
    geo.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z)
    const key = [lit, target].join('/')
    const batch = batches.get(key) || { parts: [], lit, target }
    const colors = new Float32Array(geo.attributes.position.count * 3)
    const color = new T.Color(c)
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    batch.parts.push(geo)
    batches.set(key, batch)
  }
  const box = (x, y, z, w, h, d, c, r = 0, lit = false, target = '', rx = 0, ry = 0, rz = 0) =>
    place(
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      x,
      y,
      z,
      c,
      lit,
      target,
      rx,
      ry,
      rz,
    )
  const tube = (x, y, z, top, bottom, h, c, target = '', lit = false) =>
    place(new T.CylinderGeometry(top, bottom, h, 20), x, y, z, c, lit, target)
  const panel = (x, y, z, w, h, map, rx = 0, ry = 0, target = 'desk') => {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    mesh.rotation.set(rx, ry, 0, 'YXZ')
    mesh.position.set(x, y, z)
    mesh.userData.pick = target
    scene.add(mesh)
    return mesh
  }
  const shade = canvasMap(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(3,3,17,.95)')
    g.addColorStop(0.55, 'rgba(4,4,22,.58)')
    g.addColorStop(1, 'rgba(4,4,22,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  function shadow(x, y, z, w, d) {
    const s = panel(x, y, z, w, d, shade, -Math.PI / 2, 0, '')
    s.material.transparent = true
    s.material.depthWrite = false
    s.raycast = () => {}
  }
  const halo = canvasMap(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,.55)')
    g.addColorStop(0.28, 'rgba(255,255,255,.2)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  function glow(x, y, z, size, color) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    s.position.set(x, y, z)
    s.scale.setScalar(size)
    s.raycast = () => {}
    scene.add(s)
    return s
  }
  // Midnight terrazzo with bronze seams, raised office platform and panorama.
  box(0, -0.16, 0.5, 10, 0.3, 7.9, black, 0.12)
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 8; j++)
      box(i - 4.5, -0.04, j - 2.95, 0.993, 0.08, 0.993, (i + j) % 3 === 1 ? '#38304b' : '#30304b')
  box(0, 0.01, 4.35, 9.9, 0.05, 0.05, '#ffb46c', 0, true)
  box(0, 0.16, -3.36, 10, 0.42, 0.25, metal, 0.05)
  box(0, 0.39, -3.23, 10, 0.035, 0.035, '#ff8955', 0, true)
  for (const x of [-4.94, -2.46, 2.46, 4.94]) {
    box(x, 4, -3.34, 0.13, 8, 0.15, navy)
    box(x - 0.053, 4, -3.24, 0.02, 8, 0.016, '#5366a6')
  }
  for (const sign of [-1, 1]) {
    const x = sign * 4.94
    box(x, 1.3, 0.46, 0.17, 2.6, 7.75, navy, 0.04)
    box(x, 2.6, 0.46, 0.19, 0.04, 7.75, ice, 0, true)
    for (let j = 0; j < 22; j++) box(x - sign * 0.1, 1.2, -3.15 + j * 0.34, 0.05, 2.32, 0.08, metal)
    for (const z of [-1.1, 2.8]) box(x, 3, z, 0.18, 6, 0.22, navy)
    box(sign * 4.78, 0.09, 0.46, 0.035, 0.06, 7.7, gold, 0, true)
  }
  // inset, curved desk with luminous trim
  shadow(0, 0.012, 1.38, 8.6, 4)
  for (const x of [-2.32, 2.32]) {
    box(x, 0.49, 1.38, 0.68, 0.94, 1.3, metal, 0.12)
    box(x, 0.085, 1.38, 0.77, 0.15, 1.37, navy, 0.05)
    for (let j = 0; j < 3; j++) box(x, 0.26 + j * 0.24, 2.04, 0.52, 0.19, 0.05, edge, 0.025)
  }
  box(0, 0.65, 1.78, 4.68, 0.54, 0.24, navy, 0.06)
  box(0, 0.91, 1.34, 5.62, 0.12, 1.53, '#262241', 0.055)
  box(0, 0.982, 1.34, 5.68, 0.028, 1.54, '#ffc079', 0.012, true)
  box(0, 1.02, 1.34, 5.7, 0.08, 1.55, '#ac6549', 0.04)
  box(0, 1.066, 1.3, 5.32, 0.018, 1.21, '#2c2844', 0.009)
  const label = canvasMap(768, 110, (c) => {
    c.fillStyle = '#ffcb84'
    c.font = 'bold 64px Helvetica, Arial'
    c.textAlign = 'center'
    c.fillText('A I   /   S T U D I O', 384, 77)
  })
  const plate = panel(0, 0.644, 1.906, 2.32, 0.332, label, 0, 0, 'desk')
  plate.material.transparent = true
  // Twin keybeds, luminous tracks and warm ceramics.
  for (const sign of [-1, 1]) {
    const x = 1.68 * sign,
      accent = sign === 1 ? ice : gold
    box(x, 1.103, 0.89, 0.94, 0.055, 0.4, black, 0.023)
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++)
        box(
          x + (i - 4.5) * 0.084,
          1.143,
          0.77 + j * 0.082,
          0.075,
          0.025,
          0.066,
          i === 0 || j === 3 ? accent : '#8b91b6',
          0,
          i === 0,
        )
    for (let i = 0; i < 5; i++)
      box(x - 0.43 + i * 0.205, 1.084, 1.67, 0.17, 0.01, 0.025, accent, 0, true)
    tube(sign * 2.39, 1.24, 1.31, 0.142, 0.116, 0.34, sign > 0 ? '#99ece3' : '#f3874c')
    tube(sign * 2.39, 1.423, 1.31, 0.15, 0.15, 0.048, '#fff0ce')
    tube(sign * 2.39, 1.451, 1.31, 0.123, 0.123, 0.012, '#34202c')
    shadow(sign * 2.39, 1.081, 1.31, 0.63, 0.54)
  }
  // Operable laptop faces the player, with a second display on the desk back.
  shadow(0, 1.084, 1.46, 2.6, 1.45)
  box(0, 1.14, 1.52, 1.89, 0.1, 1.06, edge, 0.04, false, 'desk')
  box(0, 1.193, 1.47, 1.66, 0.018, 0.5, black, 0.009, false, 'desk')
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 4; j++)
      box(
        (i - 6.5) * 0.113,
        1.21,
        1.31 + j * 0.109,
        0.099,
        0.022,
        0.092,
        j === 0 ? '#687a9c' : '#404562',
        0,
        false,
        'desk',
      )
  box(0, 1.198, 1.885, 0.56, 0.01, 0.205, '#96a4c2', 0, false, 'desk')
  box(0, 1.69, 1.03, 1.96, 1.064, 0.106, black, 0.052, false, 'desk', -0.15)
  panel(0, 1.7, 1.086, 1.82, 0.91, display, -0.15)
  box(0, 2.194, 1.014, 0.06, 0.02, 0.018, ice, 0, true, 'desk')
  // Server tower
  const rack = (x, z, scale = 1) => {
    const root = new T.Group()
    scene.add(root)
    root.position.set(x, 0, z)
    root.scale.setScalar(scale)
    root.userData.pick = 'server'
    const unit = (w, h, d, x, y, z, c, lit = false, r = 0) => {
      const m = new T.Mesh(
        r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
        paint(c, lit),
      )
      m.position.set(x, y, z)
      root.add(m)
      return m
    }
    unit(1.05, 2.72, 0.94, 0, 1.37, 0, metal, false, 0.09)
    unit(0.89, 2.5, 0.04, 0, 1.37, 0.48, black)
    for (let i = 0; i < 7; i++) {
      unit(0.75, 0.22, 0.07, 0, 0.39 + i * 0.31, 0.515, edge)
      const light = unit(0.5, 0.042, 0.02, -0.066, 0.39 + i * 0.31, 0.559, ice, true)
      moving.push(light)
    }
    unit(0.82, 0.049, 0.03, 0, 2.46, 0.51, gold, true)
    shadow(x, 0.012, z, 2, 2)
    return root
  }
  rack(3.43, -1.65)
  const upgrade = rack(2.32, -2.48, 0.76)
  // Books, record collection, leafy plants, a reading light.
  function plant(x, y, z, k) {
    tube(x, y + 0.28 * k, z, 0.32 * k, 0.24 * k, 0.56 * k, '#ebad82')
    tube(x, y + 0.568 * k, z, 0.31 * k, 0.31 * k, 0.04 * k, black)
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        r = (0.17 + 0.11 * Math.sin(i)) * k
      place(
        new T.SphereGeometry(1, 8, 6).scale(0.12 * k, 0.42 * k, 0.07 * k),
        x + Math.sin(a) * r,
        y + (0.86 + 0.14 * Math.sin(i * 4)) * k,
        z + Math.cos(a) * r,
        i % 2 ? '#32a78c' : '#58cca0',
        false,
        '',
        0.28 + i * 0.063,
        a,
      )
    }
  }
  plant(-3.92, 0, 0.21, 1.36)
  plant(4.26, 0, 1, 1.05)
  box(-3.24, 0.67, -1.84, 1.97, 1.35, 0.86, metal, 0.04)
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 12; i++) {
      const h = 0.31 + 0.185 * (0.5 + 0.5 * Math.sin(i * 42 + j))
      box(
        -4.03 + i * 0.14,
        0.16 + 0.56 * j + h / 2,
        -1.45,
        0.12,
        h,
        0.31,
        [gold, navy, edge, '#8e77cc', '#d0b592'][i % 5],
      )
    }
  plant(-3.83, 1.35, -1.76, 0.7)
  tube(-2.87, 1.43, -1.74, 0.19, 0.23, 0.16, black)
  tube(-2.87, 1.81, -1.74, 0.032, 0.032, 0.73, gold)
  tube(-2.87, 2.13, -1.74, 0.22, 0.4, 0.4, '#ffc06e', '', true)
  glow(-2.87, 2, -1.47, 2.3, '#ff923f')
  const lamp = new T.PointLight('#ff8c43', 5.5, 4)
  lamp.position.set(-2.87, 1.97, -1.5)
  scene.add(lamp)
  for (const { parts, lit, target } of batches.values()) {
    const geometry = mergeGeometries(parts)
    const material = lit
      ? new T.MeshBasicMaterial({ vertexColors: true })
      : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.54, metalness: 0.12 })
    const mesh = new T.Mesh(geometry, material)
    if (target) mesh.userData.pick = target
    scene.add(mesh)
    parts.forEach((p) => p.dispose())
  }
  const serverLight = new T.PointLight('#52eaea', 4, 4)
  serverLight.position.set(3.26, 1.55, -0.65)
  scene.add(serverLight)
  const warm = glow(3.45, 1.52, -0.96, 2.1, ice)
  return (t, state) => {
    upgrade.visible = state.boost
    const fault = state.phase === 'review' && !state.passed
    const color = fault ? '#ff3e42' : ice
    warm.material.color.set(color)
    serverLight.color.set(color)
    const speed = state.working ? 12 : 2.4
    serverLight.intensity = (state.working ? 8 : 3) + Math.sin(t * speed)
    moving.forEach((m, i) => {
      m.scale.x = 0.62 + 0.34 * Math.sin(t * speed + i)
      m.material = paint(color, true)
    })
  }
}

// The studio photographer hovers near the window while waiting for an assignment.
export function makeScout(scene) {
  const drone = new T.Group()
  drone.userData.pick = 'city'
  scene.add(drone)
  function part(x, y, z, geo, color, lit = false) {
    const mesh = new T.Mesh(
      geo,
      lit ? new T.MeshBasicMaterial({ color }) : new T.MeshPhongMaterial({ color, shininess: 55 }),
    )
    mesh.position.set(x, y, z)
    drone.add(mesh)
    return mesh
  }
  part(0, 0, 0, new RoundedBoxGeometry(0.65, 0.39, 0.33, 2, 0.09), '#ffb529')
  part(0, 0.229, 0, new RoundedBoxGeometry(0.22, 0.11, 0.21, 1, 0.04), '#ef8231')
  for (const [z, r, c, lit] of [
    [0.18, 0.18, '#29223b'],
    [0.23, 0.135, '#96fcff', true],
    [0.25, 0.1, '#111735'],
    [0.28, 0.05, '#bdfbff', true],
  ])
    part(0, 0, z, new T.CylinderGeometry(r, r, 0.06, 18), c, lit).rotation.x = Math.PI / 2
  const rotors = [-1, 1].map((s) => {
    part(s * 0.37, 0.08, 0, new RoundedBoxGeometry(0.14, 0.11, 0.12, 1, 0.03), '#30253d')
    return part(s * 0.395, 0.173, 0, new T.BoxGeometry(0.4, 0.02, 0.061), '#fcf3dc', true)
  })
  return (t, state) => {
    drone.visible = state.scout
    if (!state.scout) return
    drone.position.set(
      -2.51 + 0.16 * Math.cos(t * 1.1),
      2.85 + 0.09 * Math.sin(t * 2.7),
      -0.29 + 0.19 * Math.sin(t),
    )
    drone.rotation.set(0.16, 0.42 + 0.3 * Math.sin(t * 0.7), 0.09 * Math.sin(t * 2))
    for (const m of rotors) m.rotation.y = t * 22
  }
}
