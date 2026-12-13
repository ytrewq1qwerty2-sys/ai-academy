import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { createCrew } from './crew'
export function studio(canvas, id, step) {
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 80)
  r.setPixelRatio(Math.min(2, devicePixelRatio))
  r.shadowMap.enabled = true
  r.shadowMap.type = T.PCFShadowMap
  const key = new T.DirectionalLight(0xfffaf0, 2.1)
  key.position.set(-5, 9, 6)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -5, right: 5, bottom: -5, top: 5 })
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.normalBias = 0.019
  key.shadow.radius = 4
  const rim = new T.DirectionalLight(0xbde3ff, 2.35)
  rim.position.set(3, 4, -4)
  scene.add(key, rim, new T.HemisphereLight(0xe4efff, 0x95969f, 1.58))
  const group = (parent, x, y, z) => {
    let o = new T.Group()
    parent.add(o)
    o.position.set(x, y, z)
    return o
  }
  const item = (p, g, c, x, y, z, lit = false) => {
    const o = new T.Mesh(
      g,
      lit
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({ color: c, roughness: 0.7 }),
    )
    o.castShadow = o.receiveShadow = !lit
    p.add(o)
    o.position.set(x, y, z)
    return o
  }
  const box = (p, c, x, y, z, w, h, d, b = 0.035, l = false) =>
    item(p, new RoundedBoxGeometry(w, h, d, 2, b), c, x, y, z, l)
  const cyl = (p, c, x, y, z, w, h) => item(p, new T.CylinderGeometry(w, w * 0.85, h, 36), c, x, y, z)
  const ink = 0x20272e,
    slate = 0x47535e,
    white = 0xbec9cb,
    acid = 0xc4ff67,
    coral = 0xff7963
  const move = createCrew(scene)
  const [dev, qa] = ['codex', 'qa'].map((name) => scene.children.find((o) => o.userData.pick === name))
  for (let a of [dev, qa])
    a.traverse((m) => {
      if (m.isMesh && !m.material.transparent) m.castShadow = true
    })
  let lights = [],
    targets = [],
    turn = 0
  function rack(p, x, z, n) {
    for (let i = 0; i < n; i++) {
      let y = 0.225 + i * 0.46
      box(p, slate, x, y, z, 1.48, 0.44, 1.17, 0.085)
      box(p, ink, x, y, z + 0.59, 1.38, 0.35, 0.04)
      for (let j = 0; j < 10; j++)
        box(p, 0x10161b, x - 0.54 + j * 0.075, y, z + 0.615, 0.035, 0.18, 0.01)
      box(p, acid, x + 0.46, y, z + 0.62, 0.14, 0.045, 0.02, 0.01, true)
    }
  }
  function screen(p, x, z, s) {
    let g = group(p, x, 0, z)
    g.scale.setScalar(s)
    box(g, white, 0, 0.045, 0, 1.9, 0.09, 1.16)
    box(g, ink, 0, 0.095, -0.08, 1.63, 0.02, 0.57)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 12; j++)
        box(g, slate, -0.71 + j * 0.129, 0.112, -0.29 + i * 0.134, 0.11, 0.015, 0.1, 0.006)
    box(g, 0x8e9da5, 0, 0.094, 0.36, 0.63, 0.01, 0.3)
    let h = group(g, 0, 0.11, -0.5)
    h.rotation.x = -0.19
    box(h, slate, 0, 0.61, 0, 1.9, 1.23, 0.1, 0.065)
    box(h, 0x111921, 0, 0.61, 0.05, 1.81, 1.14, 0.02)
    for (let j = 0; j < 3; j++)
      box(h, white, -0.76 + j * 0.1, 1.065, 0.07, 0.05, 0.05, 0.02, 0.02, true)
    for (let j = 0; j < 5; j++)
      box(
        h,
        j === 2 ? acid : slate,
        -0.49 + (j % 3) * 0.14,
        0.87 - j * 0.153,
        0.07,
        0.55 + (j % 3) * 0.23,
        0.058,
        0.02,
        0.015,
        true,
      )
    lights.push(box(h, coral, 0.52, 0.55, 0.08, 0.51, 0.51, 0.02, 0.06, true))
    for (let i = 0; i < 2; i++) box(h, ink, 0.52, i ? 0.44 : 0.61, 0.11, 0.064, i ? 0.06 : 0.17, 0.015)
  }
  if (id === 0) {
    camera.position.set(4, 7.7, 11)
    camera.lookAt(0, 1.25, 0)
    let p = group(scene, 0, 0, 0)
    box(p, ink, 0, -0.28, 0, 6.6, 0.47, 5.14, 0.17)
    box(p, 0x858f95, 0, -0.085, 0, 6.63, 0.18, 5.18, 0.08)
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) box(p, slate, i * 2.18, 0.015, j * 1.7, 2.165, 0.04, 1.685, 0.02)
    box(p, ink, 0, 1.5, -2.46, 6.57, 3, 0.18)
    for (let i = 0; i < 24; i++) box(p, 0x36434d, -3.1 + i * 0.265, 1.52, -2.31, 0.115, 2.9, 0.12)
    box(p, white, 0, 3, -2.39, 6.6, 0.095, 0.36)
    box(p, 0xeaf5ff, 0, 2.91, -2.18, 6.25, 0.04, 0.05, 0.01, true)
    box(p, ink, -0.67, 1.89, -2.16, 3.55, 1.51, 0.13, 0.09)
    for (let i = 0; i < 21; i++)
      box(
        p,
        i < 13 ? acid : slate,
        -2.09 + i * 0.14,
        1.73,
        -2.08,
        0.087,
        0.22 + Math.sin(i * 0.48) ** 2 * 0.54,
        0.04,
        0.012,
        true,
      )
    rack(p, 2.35, -1.57, 5)
    for (let i = 0; i < 2; i++) {
      let x = i ? 1.54 : -1.45,
        z = i ? 0.0 : 1.04
      box(p, ink, x, 0.48, z, 2.45, 0.95, 0.93, 0.1)
      box(p, white, x, 1, z, 2.65, 0.12, 1.14, 0.05)
      box(p, i ? 0xb7e6f4 : acid, x - 0.89, 0.75, z + 0.48, 0.35, 0.045, 0.01, 0.01, true)
      let laptop = group(p, x - 0.14, 1.065, z + 0.09)
      laptop.rotation.y = Math.PI
      screen(laptop, 0, 0, 0.68)
      box(laptop, 0x263039, 0, 0.441, 0.438, 1.25, 0.78, 0.055, 0.04).rotation.x = 0.19
      for (let side of [-1, 1])
        box(
          laptop,
          i ? 0xb7e6f4 : acid,
          0.053 * side,
          0.44,
          0.51,
          0.047,
          0.22,
          0.022,
          0.01,
          true,
        ).rotation.z = side * 0.51
      cyl(p, ink, x + 0.82, 1.235, z, 0.13, 0.35)
    }
    cyl(p, 0x939fa1, -2.86, 0.38, -1.7, 0.35, 0.73)
    for (let i = 0; i < 16; i++) {
      let leaf = item(
        p,
        new T.SphereGeometry(1, 10, 9),
        i % 2 ? 0x779569 : 0x507360,
        -2.86 + Math.sin(i * 3) * 0.26,
        1 + (i % 4) * 0.13,
        -1.7 + Math.cos(i * 3) * 0.26,
      )
      leaf.scale.set(0.115, 0.62, 0.114)
      leaf.rotation.z = -Math.sin(i * 3) * 0.6
    }
    for (let i = 0; i < 5; i++)
      box(p, acid, -2.8 + 0.16 * i, -0.25, 2.58, 0.08, 0.13, 0.01, 0.01, true).rotation.z = -0.42
    targets = [
      [dev, -1.55, 0.055, 0.05, 0.31, 1.17],
      [qa, 1.28, 0.055, -1, -0.1, 1.2],
    ]
  } else if (id === 1) {
    camera.position.set(0, 2.27, 8)
    camera.lookAt(0, 1.68, 0)
    dev.visible = false
    targets = [
      [qa, 0.08, 0, 0, -0.29, 1],
      [dev, -0.06, -0.05, 0, 0.18, 0.94],
    ]
    box(scene, 0x303f48, 0, 1, -2, 7, 5, 0.1)
    for (let j = 0; j < 28; j++) box(scene, 0x1e2b33, j * 0.15 - 2, 1, -1.8, 0.086, 5, 0.23)
    for (let x of [-0.97, 0.91]) box(scene, 0xbce6ed, x, 1, -1.65, 0.042, 5, 0.04, 0.02, true)
    box(scene, ink, 0, 0.34, 1, 6, 1.29, 1)
    let pad = group(scene, -0.18, 1.1, 0.81)
    pad.rotation.set(-0.35, 0.27, 0.03)
    box(pad, slate, 0, 0, 0, 1.17, 0.79, 0.07, 0.06)
    box(pad, ink, 0, 0, 0.04, 1.12, 0.73, 0.02)
    lights.push(box(pad, coral, 0, 0.26, 0.055, 0.93, 0.015, 0.02, 0.005, true))
    for (let j = 0; j < 4; j++)
      box(
        pad,
        j === 2 ? 0xff987d : white,
        -0.16 + 0.046 * j,
        0.133 - j * 0.11,
        0.056,
        0.57 + 0.14 * (j % 2),
        0.037,
        0.02,
        0.01,
        true,
      )
  } else {
    dev.visible = qa.visible = false
    camera.position.set(0, 6, 12)
    camera.lookAt(0, 0, 0)
    for (let i = 0; i < 3; i++) {
      let p = group(scene, 0, 0, 0)
      targets.push([p, 0, 0, 0, i === 1 ? -0.53 : 0.51, 0.89])
      box(p, 0x29333b, 0, -0.13, 0, 2.55, 0.23, 1.95, 0.095)
      box(p, 0x53616b, 0, 0, 0, 2.55, 0.046, 1.95)
      if (i === 0) screen(p, 0, 0.05, 1)
      if (i === 1) rack(p, 0, 0, 3)
      if (i === 2) {
        box(p, white, 0, 0.72, 0, 1.42, 1.42, 1.42, 0.19)
        for (let k = 0; k < 3; k++)
          box(p, ink, (k - 1) * 0.27, 0.72, 0.72, 0.147, [0.42, 0.77, 0.55][k], 0.038)
        box(p, ink, 0, 0.72, 0, 1.426, 0.125, 1.426)
      }
    }
  }
  const ro = new ResizeObserver(() => {
    previous = null
    let w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    r.setSize(w, h, false)
    let size =
      id === 0 ? Math.max(8.67, (6.96 * w) / h) : id === 1 ? Math.max(2.14, (1.62 * w) / h) : 6.9
    camera.left = -size / 2
    camera.right = size / 2
    camera.top = ((size / 2) * h) / w
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    if (id === 2)
      targets.forEach((v, i) => {
        v[1] = [-1.55, 1.46, -1.55][i]
        v[2] = ([0.32, 0, -0.32][i] * 2 * camera.top - (h < 310 ? 0.16 : 0.29)) / 0.894
        v[5] = Math.min(0.9, (h / w) * 0.66)
      })
  })
  ro.observe(canvas)
  let t0 = 0,
    frame,
    previous
  function draw(ms) {
    frame = requestAnimationFrame(draw)
    if (document.hidden || ms - t0 < 40 || !canvas.clientWidth) return
    if (
      previous === step.current &&
      (id === 2 || matchMedia('(prefers-reduced-motion: reduce)').matches)
    )
      return
    previous = step.current
    t0 = ms
    let s = step.current.active
    if (id === 1) {
      qa.visible = !s
      dev.visible = !!s
    }
    move(ms / 1000, {
      phase: step.current.phase,
      focus: s ? 'codex' : 'qa',
      working: step.current.working,
    })
    turn += ((s ? 1 : 0) - turn) * 0.14
    for (let [o, x, y, z, a, k] of targets) {
      o.position.set(x, y, z)
      o.rotation.y = a + (id === 1 ? 0.11 * turn : 0)
      o.scale.setScalar(k)
    }
    for (let o of lights) o.material.color.set(s && id === 2 ? acid : coral)
    r.render(scene, camera)
    canvas.dataset.ready = 'true'
  }
  draw(0)
  return () => {
    ro.disconnect()
    cancelAnimationFrame(frame)
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
    })
    key.shadow.dispose()
    r.dispose()
    r.forceContextLoss()
  }
}
