import * as T from 'three'
import { assess } from './photo.js'
import { makeOffice, makeScout } from './furniture.js'
import { createCity } from './city.js'
import { createCrew } from './crew.js'
import { design } from './studio.js'
import menuURL from '../art/menu.webp'

function screenTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 384
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
function draw(map, state, image, poster) {
  const ctx = map.image.getContext('2d')
  const text = (str, x, y, size, color = '#fff') => {
    ctx.fillStyle = color
    ctx.font = 'bold ' + size + 'px Arial'
    ctx.fillText(str, x, y)
  }
  const { title, price, right, burger } = design(state.prompt)
  ctx.fillStyle = '#11132b'
  ctx.fillRect(0, 0, 768, 384)
  if (poster || ['draft', 'sent'].includes(state.phase)) {
    if (burger && image.naturalWidth) ctx.drawImage(image, right ? 0 : -160, 0, 768, 384)
    text(title, 30, 125, 65)
    text('Смэш', 30, 199, 70)
    text((price || '—') + ' ₽', 30, 310, 65, '#ffe992')
  } else if (state.phase === 'review' || state.working === 'review') {
    for (let j = 0; j < 50; j++) {
      ctx.fillStyle = j === 0 ? '#64ffe2' : state.passed ? '#343a67' : '#ff655b'
      ctx.beginPath()
      ctx.arc(103 + (j % 10) * 61, 64 + Math.floor(j / 10) * 51, 16, 0, 7)
      ctx.fill()
    }
    text(
      state.working ? 'ТЕСТ API' : state.passed ? '01 / 50   •   OK' : '50 / 50   •   СБОЙ',
      90,
      344,
      52,
    )
  } else if (state.phase === 'chat') {
    text('POINT TV', 54, 80, 40, '#ffb966')
    text('BURGER LAB', 50, 200, 94)
    text('01   /   НОВЫЙ ЗАКАЗ', 54, 311, 42, '#98fadf')
  } else {
    text('CODEX   /   ' + (state.access === 'write' ? 'RW' : 'READ'), 46, 84, 47, '#d7c3ff')
    text(
      state.secure ? 'server/menu.js' : 'public/menu.js',
      46,
      180,
      69,
      state.secure ? '#66ffe5' : '#ff8b67',
    )
    text(state.gate === 'none' ? 'Вход для всех' : 'Проверка сессии', 46, 295, 49)
  }
  map.needsUpdate = true
}

export function startWorld(canvas, getState, pick, fail) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(46, 1, 0.08, 180)
  scene.background = new T.Color('#161b41')
  scene.add(new T.HemisphereLight('#ffe9fa', '#7778be', 1.9))
  const key = new T.DirectionalLight('#fff0d9', 2.3)
  key.position.set(-4, 7, 4)
  scene.add(key)
  const rim = new T.DirectionalLight('#7e9eff', 2.5)
  rim.position.set(2, 2, -4)
  scene.add(rim)
  const screen = screenTexture(),
    ad = screenTexture()
  const image = new Image()
  image.src = menuURL
  const interior = new T.Group()
  scene.add(interior)
  const scout = makeScout(interior)
  const city = createCity(scene, ad),
    room = makeOffice(interior, screen),
    crew = createCrew(interior)
  const ray = new T.Raycaster(),
    pointers = new Map(),
    target = new T.Vector3(),
    aim = new T.Vector3(),
    position = new T.Vector3()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let yaw = 0,
    pitch = 0,
    zoom = 1,
    lastDist,
    start,
    dragged = false,
    frame = 0,
    last = 0,
    time = 0,
    view,
    signature,
    showIntro = !reduce && !getState().skipIntro
  let dpi = Math.min(1.7, devicePixelRatio),
    samples = 0,
    elapsed = 0
  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(dpi)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  let visible = true
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  visibility.observe(canvas)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  const clamp = T.MathUtils.clamp
  const reset = () => {
    yaw = pitch = 0
    zoom = 1
  }
  function pointerDown(e) {
    showIntro = false
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, [e.clientX, e.clientY])
    if (pointers.size === 1) {
      start = [e.clientX, e.clientY]
      dragged = false
    } else {
      lastDist = distance()
      dragged = true
    }
  }
  function distance() {
    const [a, b] = pointers.values()
    return Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  function move(e) {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    pointers.set(e.pointerId, [e.clientX, e.clientY])
    if (pointers.size >= 2) {
      const dist = distance()
      zoom = clamp((zoom * lastDist) / Math.max(1, dist), 0.52, 1.34)
      lastDist = dist
    } else if (dragged || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5) {
      dragged = true
      yaw = clamp(yaw - (e.clientX - prev[0]) * 0.006, -0.88, 0.88)
      pitch = clamp(pitch + (e.clientY - prev[1]) * 0.004, -0.18, 0.52)
    }
  }
  function up(e) {
    if (!pointers.delete(e.pointerId) || dragged || e.type !== 'pointerup') return
    if (getState().photo) return
    const b = canvas.getBoundingClientRect()
    ray.setFromCamera(
      { x: (2 * (e.clientX - b.left)) / b.width - 1, y: 1 - (2 * (e.clientY - b.top)) / b.height },
      camera,
    )
    for (const hit of ray.intersectObjects(scene.children)) {
      let obj = hit.object,
        id,
        hidden = false
      while (obj) {
        if (!obj.visible) hidden = true
        if (obj.userData.pick) id = obj.userData.pick
        obj = obj.parent
      }
      if (!hidden && id) {
        pick(id)
        return
      }
    }
    pick('room')
  }
  function wheel(e) {
    e.preventDefault()
    zoom = clamp(zoom * Math.exp(e.deltaY * 0.001), 0.52, 1.34)
    showIntro = false
  }
  const events = {
    pointerdown: pointerDown,
    pointermove: move,
    pointerup: up,
    pointercancel: up,
    wheel,
    webglcontextlost: fail,
  }
  for (const [name, fn] of Object.entries(events)) canvas.addEventListener(name, fn, { passive: false })
  const sign = [
    [-2.5, 3.95],
    [2.5, 3.95],
    [2.5, 1.45],
    [-2.5, 1.45],
  ].map(([x, y]) => new T.Vector3(x, y, -10))
  let zoomEvent,
    lastScore = 0,
    capture
  const rig = new T.Spherical(),
    vector = new T.Vector3()
  function frameAt(ms) {
    frame = requestAnimationFrame(frameAt)
    if (document.hidden || ms - last < 1000 / 32 || !canvas.clientWidth || !visible) return
    const dt = last ? Math.min(0.14, (ms - last) / 1000) : 0.033
    last = ms
    time += dt
    if (++samples <= 60) elapsed += dt
    if (samples === 60 && elapsed > 3.5 && dpi > 1) {
      dpi = 1
      resize()
    }
    const state = getState()
    const key = JSON.stringify([
      state.phase,
      state.prompt,
      state.working,
      state.gate,
      state.access,
      state.secure,
      state.passed,
      image.naturalWidth,
    ])
    if (key !== signature) {
      draw(screen, state, image, false)
      draw(ad, state, image, true)
      signature = key
    }
    const mode = state.focus
    if (view !== state.cameraKey) {
      if (view !== undefined) showIntro = false
      view = state.cameraKey
      reset()
    }
    const intro = showIntro && time < 2.65
    const pull = intro ? T.MathUtils.smoothstep(time, 0.38, 2.65) : 1
    const widthFit = clamp(0.81 / camera.aspect, 0.9, 1.45)
    const side = mode === 'codex' ? -1 : 1
    if (mode === 'city') {
      if (state.photo) {
        aim.set(0, 2.7, -10)
        position.set(3.35, 3.58, -10 + Math.max(7.5, 9.3 / camera.aspect))
        if (zoomEvent !== state.zoomEvent) {
          if (state.zoomEvent) zoom = clamp(zoom * state.factor, 0.52, 1.34)
          zoomEvent = state.zoomEvent
        }
      } else if (state.closeUp) {
        aim.set(0, 2.55, -10)
        position.set(0.32, 3.55, -10 + Math.max(7.7, 8.75 * widthFit))
      } else {
        aim.set(0, 1.12, -10)
        position.set(1.32, 1.47, 0.39)
      }
    } else if (mode === 'desk') {
      aim.set(0, 1.62, 1)
      position.set(0.06, 2.39, 1 + 3.46 * widthFit)
    } else if (mode === 'codex' || mode === 'qa') {
      const walk = state.walking
      aim.set(side * (walk ? 3.45 : 1.68), 1.58, walk ? 1.65 : 0)
      position.set(side * (walk ? 2.45 : 1.22), 2.6, aim.z + 3.92 * widthFit)
    } else if (mode === 'server') {
      aim.set(3.2, 1.42, -1.62)
      position.set(2.18, 2.55, 2.83 * widthFit)
    } else {
      aim.set(0, 1.72, 0.1)
      position.set(0.38, 3.98, 8.52 * widthFit)
      if (intro) {
        position.lerpVectors(vector.set(1.1, 3.75, -10 + 8.8 * widthFit), position, pull)
        aim.lerpVectors(vector.set(0, 2.7, -10), aim, pull)
      }
    }
    vector.subVectors(position, aim)
    rig.setFromVector3(vector)
    rig.theta += yaw
    rig.phi = clamp(rig.phi - pitch, 0.38, 1.52)
    rig.radius *= zoom
    position.setFromSpherical(rig).add(aim)
    const blend = reduce || samples === 1 || intro ? 1 : 1 - Math.exp(-dt * 5.6)
    camera.position.lerp(position, blend)
    target.lerp(aim, blend)
    camera.lookAt(target)
    // Exterior camera avoids cutting through the glass and the crew on narrow phones.
    interior.visible = mode !== 'city' && (!intro || pull > 0.31)
    city(time, state)
    room(time, state)
    crew(time, state)
    scout(time, state)
    renderer.render(scene, camera)
    if (state.photo && (time - lastScore > 0.16 || capture !== state.shutter)) {
      lastScore = time
      const score = assess(
        sign.map((p) => {
          const v = p.clone().project(camera)
          return { x: (1 + v.x) / 2, y: (1 - v.y) / 2, z: v.z }
        }),
      )
      const save = state.shutter && capture !== state.shutter
      capture = state.shutter
      if (save || state.scout) state.onShot(score, save ? canvas.toDataURL('image/jpeg', 0.94) : null)
    }
    if (!state.photo) capture = null
    if (samples === 1 || samples % 30 === 0) {
      canvas.dataset.ready = 'true'
      canvas.dataset.draws = renderer.info.render.calls
      canvas.dataset.faces = renderer.info.render.triangles
    }
  }
  const clean = () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    visibility.disconnect()
    for (const [name, fn] of Object.entries(events)) canvas.removeEventListener(name, fn)
    const resources = new Set([screen, ad])
    scene.traverse((o) => {
      if (o.isInstancedMesh) resources.add(o)
      if (o.geometry) resources.add(o.geometry)
      if (o.material)
        for (const m of [o.material].flat()) {
          resources.add(m)
          if (m.map) resources.add(m.map)
        }
    })
    resources.forEach((r) => r.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
  }
  try {
    frameAt(performance.now() + 35)
  } catch (err) {
    clean()
    throw err
  }
  return clean
}
