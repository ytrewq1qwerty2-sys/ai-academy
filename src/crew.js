import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const { PI, sin, cos } = Math
const { smoothstep, damp, lerp } = T.MathUtils
const sides = [-1, 1]
const ink = 0x282134,
  steel = 0x63627b
const box = (w, h, d, r, detail = 1) => new RoundedBoxGeometry(w, h, d, detail, r)
const ball = (w, h = w, d = w) => new T.SphereGeometry(1, 16, 10).scale(w, h, d)
const drum = (r, h, n = 24) => new T.CylinderGeometry(r, r, h, n)
const ring = (r, w) => new T.TorusGeometry(r, w, 6, 30)

function child(parent, obj, x = 0, y = 0, z = 0) {
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}

// One draw per rigid assembly. Bake the trim and the shell into the same mesh.
function assembly(parent, material, build) {
  const parts = []
  build((geometry, tint, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    const rgb = new T.Color(tint)
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(g)
  })
  return child(parent, new T.Mesh(mergeGeometries(parts), material))
}

function canvasMap(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

function lens(width, height, depth) {
  // A compound curve for the face glass and matching bezel.
  const g = box(width, height, 0.45, 0.225, 5).scale(1, 1, depth / 0.45)
  const { position: p, uv, normal } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) * 2) / width,
      v = (p.getY(i) * 2) / height
    uv.setXY(i, 0.5 + 0.5 * u, 0.5 + 0.5 * v)
    // Keep the bevel smooth across the non-indexed triangles.
    const nz = normal.getZ(i)
    normal.setXYZ(i, normal.getX(i) + 0.22 * u * nz, normal.getY(i) + 0.23 * v * nz, nz)
    p.setXYZ(
      i,
      p.getX(i) * (1 - 0.05 * v * v),
      p.getY(i) * (1 - 0.089 * u * u),
      p.getZ(i) - 0.055 * u * u - 0.038 * v * v,
    )
  }
  g.normalizeNormals()
  return g
}

function visor(head, qa) {
  const map = canvasMap(384, 256)
  const ctx = map.image.getContext('2d')
  const g = lens(0.957, 0.646, 0.245)
  const glass = new T.MeshPhongMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    color: 0x151515,
    specular: 0x38334c,
    shininess: 85,
  })
  child(head, new T.Mesh(g, glass), 0, 0, 0.389)
  let expression
  return (next) => {
    if (next === expression) return
    expression = next
    const light = ctx.createLinearGradient(0, 0, 80, 256)
    light.addColorStop(0, '#322b49')
    light.addColorStop(0.52, '#090919')
    light.addColorStop(1, qa ? '#141432' : '#2e1923')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, 384, 256)
    ctx.save()
    ctx.translate(48, 9)
    ctx.transform(0.91, 0.34, -0.53, 0.82, 0, 0)
    ctx.fillStyle = '#cecaff28'
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) ctx.fillRect(i * 32, j * 24, 29, 21)
    ctx.restore()
    ctx.save()
    ctx.translate(317, 39)
    ctx.rotate(-0.53)
    ctx.fillStyle = '#fff4cb44'
    ctx.fillRect(-32, -12, 28, 30)
    ctx.fillRect(0, -12, 20, 30)
    ctx.restore()
    ctx.save()
    ctx.strokeStyle = qa ? '#49fffa' : '#ffce42'
    ctx.lineCap = 'round'
    ctx.shadowColor = qa ? '#00ffeb' : '#ff7300'
    function lightStroke(w) {
      ctx.lineWidth = w
      ctx.shadowBlur = 31
      ctx.stroke()
      ctx.shadowBlur = 11
      ctx.stroke()
    }
    for (const s of sides) {
      const x = 192 + s * 86
      ctx.beginPath()
      if (next === 'blink') {
        ctx.moveTo(x - 25, 139)
        ctx.lineTo(x + 25, 139)
      } else if (next === 'busy') {
        ctx.moveTo(x, 112)
        ctx.lineTo(x, 151)
      } else {
        ctx.moveTo(x - 37, 149)
        ctx.bezierCurveTo(x - 34, 80, x + 34, 80, x + 37, 149)
      }
      lightStroke(next === 'busy' ? 32 : 19)
      if (qa) {
        ctx.beginPath()
        for (let i = 0; i < 3; i++) {
          const a = x + s * (27 + i * 13)
          ctx.moveTo(a, 172)
          ctx.lineTo(a + s * 6, 186)
        }
        lightStroke(5)
      }
    }
    ctx.restore()
    map.needsUpdate = true
  }
}

function robot(scene, qa, plastic, led, shadow) {
  const side = qa ? 1 : -1,
    pick = qa ? 'qa' : 'codex'
  const shell = qa ? 0xba73ed : 0xffe6dc,
    trim = qa ? 0x17c6c8 : 0xff7121
  const glow = qa ? 0x52fff5 : 0xffdb53
  const root = child(scene, new T.Group(), side * 1.68)
  root.userData.pick = pick
  const shade = child(root, new T.Mesh(new T.PlaneGeometry(1.7, 1.3), shadow), 0, 0.015, 0)
  shade.raycast = () => {}
  shade.rotation.x = -PI / 2
  const body = child(root, new T.Group())
  const head = child(body, new T.Group(), 0, qa ? 1.856 : 1.886)
  if (qa) head.scale.setScalar(0.91)
  assembly(head, plastic, (put) => {
    put(box(1.112, 0.851, 0.858, 0.332, 4), shell)
    put(lens(1.007, 0.698, 0.282), ink, 0, 0, 0.338)
    put(box(0.285, 0.036, 0.34, 0.018), qa ? trim : steel, 0, 0.421, -0.024)
    for (const s of sides) {
      put(drum(0.225, 0.095), ink, s * 0.543, -0.035, -0.028, 0, 0, PI / 2)
      put(drum(0.206, 0.107), trim, s * 0.591, -0.035, -0.028, 0, 0, PI / 2)
      put(drum(0.177, 0.037), steel, s * 0.651, -0.035, -0.028, 0, 0, PI / 2)
      put(ring(0.182, 0.011), ink, s * 0.638, -0.035, -0.028, 0, PI / 2)
      put(drum(0.16, 0.039), qa ? 0x10516b : 0xaf3917, s * 0.666, -0.035, -0.028, 0, 0, PI / 2)
    }
    if (!qa) {
      put(new T.TorusGeometry(0.541, 0.052, 8, 36, PI).scale(1, 0.907, 1), trim, 0, 0.035, -0.036)
      for (const s of sides)
        put(box(0.1, 0.119, 0.155, 0.029), steel, s * 0.534, 0.175, -0.027, 0, 0, -s * 0.25)
    } else {
      put(drum(0.017, 0.168, 10), steel, 0.194, 0.462, -0.093, 0, 0, -0.3)
      put(ball(0.044, 0.045, 0.045), trim, 0.172, 0.403, -0.093)
    }
  })
  assembly(head, led, (put) => {
    for (const s of sides) {
      put(ring(0.121, 0.014), glow, s * 0.688, -0.035, -0.028, 0, PI / 2)
      if (!qa) put(ball(0.014, 0.046, 0.046), glow, s * 0.688, -0.035, -0.028)
    }
    if (qa) {
      put(ball(0.069), glow, 0.221, 0.571, -0.093)
      put(ball(0.017), 0xffffff, 0.197, 0.604, -0.039)
    }
  })
  const face = visor(head, qa)
  assembly(body, plastic, (put) => {
    put(drum(0.167, 0.18), ink, 0, 1.429)
    put(drum(0.184, 0.046), trim, 0, 1.402)
    put(box(0.747, 0.635, 0.55, 0.217, 3), shell, 0, 1.07)
    put(box(0.331, 0.2, 0.043, 0.021), ink, 0, 1.181, 0.27)
    put(drum(0.279, 0.119), steel, 0, 0.769)
    put(drum(0.256, 0.062), ink, 0, 0.702)
    put(ball(0.247, 0.138, 0.247), trim, 0, 0.688)
    for (const s of sides) {
      put(ball(0.145), ink, s * 0.363, 1.21, 0.025)
      put(ball(0.123, 0.127, 0.133), trim, s * 0.406, 1.21, 0.028)
    }
  })
  assembly(body, led, (put) => {
    put(drum(0.258, 0.027), glow, 0, 0.683)
    put(drum(0.157, 0.018), glow, 0, 0.571)
    if (qa) put(drum(0.087, 0.012, 3), glow, 0, 1.198, 0.296, PI / 2)
    else
      for (const i of [-1, 0, 1])
        put(box(0.029, 0.092, 0.017, 0.008), glow, 0.077 * i, 1.18, 0.298, 0, 0, 0.24)
  })
  const arms = sides.map((s) => {
    const upper = assembly(body, plastic, (put) => {
      put(drum(0.086, 1, 16), steel, 0, 0, 0.5, PI / 2)
      put(drum(0.113, 0.56, 16), shell, 0, 0, 0.39, PI / 2)
      put(drum(0.12, 0.073, 16), trim, 0, 0, 0.68, PI / 2)
    })
    upper.position.set(0.416 * s, 1.21, 0.04)
    const lower = assembly(body, plastic, (put) => {
      put(box(0.259, 0.249, 0.769, 0.119, 2), shell, 0, 0, 0.456)
      put(drum(0.135, 0.053), trim, 0, 0, 0.703, PI / 2)
      put(drum(0.099, 0.204), ink, 0, 0, 0.861, PI / 2)
    })
    const hand = child(body, new T.Group())
    assembly(hand, plastic, (put) => {
      put(ball(0.111, 0.073, 0.105), shell)
      put(ball(0.038, 0.044, 0.067), shell, -s * 0.092, -0.025, 0.036, 0, -s * 0.5)
    })
    const fingers = assembly(hand, plastic, (put) => {
      for (const i of [-1, 0, 1]) {
        put(ball(0.033, 0.039, 0.037), ink, i * 0.066, -0.01, 0.07)
        put(ball(0.032, 0.036, 0.057), shell, i * 0.066, -0.034, 0.112, 0.54)
      }
    })
    const socket = child(body, new T.Mesh(ball(0.121), new T.MeshPhongMaterial({ color: ink })))
    return (t, tap, reach, away) => {
      const beat = sin(t * 19 + s * 1.61)
      const lift = tap * (1 + beat) * 0.036
      const drift = away * cos(t * 6 + s * 1.56)
      const wrist = hand.position
      wrist.set(
        s * (0.261 + 0.16 * away + 0.179 * reach + 0.059 * tap * sin(t * 4 + s)),
        1.244 + lift + 0.2 * reach - 0.421 * smoothstep(away, 0.65, 1),
        0.749 - 0.52 * away + 0.1 * drift - 0.245 * reach + 0.04 * tap * cos(t * 3 + s),
      )
      hand.rotation.set(
        0.05 + 0.21 * tap * beat + 0.66 * away - 0.56 * reach,
        -s * 0.23 + s * reach,
        0.22 * reach * s,
      )
      fingers.rotation.x = tap * (0.14 - 0.21 * beat)
      const elbow = lower.position
      elbow.set(
        s * (0.51 + 0.115 * reach),
        1.195 + 0.022 * beat * tap - 0.265 * away + 0.089 * reach,
        0.369 - 0.276 * away + 0.048 * drift,
      )
      socket.position.copy(elbow)
      upper.scale.z = upper.position.distanceTo(elbow)
      lower.scale.z = elbow.distanceTo(wrist)
      upper.quaternion.setFromUnitVectors(
        forward,
        direction.subVectors(elbow, upper.position).normalize(),
      )
      lower.quaternion.setFromUnitVectors(forward, direction.subVectors(wrist, elbow).normalize())
    }
  })
  const forward = new T.Vector3(0, 0, 1),
    direction = new T.Vector3()
  let route = 0,
    tap = 0,
    reach = 0
  return (t, dt, state, age, reduce) => {
    const focus = state.focus === pick,
      walk = focus && Boolean(state.walking)
    const typing = qa
      ? state.working === 'review'
      : state.working === 'draft' || state.working === 'code'
    const transfer = state.phase === 'handoff' && !state.walking
    route = reduce ? Number(walk) : T.MathUtils.clamp(route + ((walk ? 1 : -1) * dt) / 1.65, 0, 1)
    const away = smoothstep(route, 0, 0.185),
      along = smoothstep(route, 0.52, 1)
    const swing = reduce ? 0 : sin(t * 2.7 + (qa ? 2 : 0))
    const hop =
      state.phase === 'sent' && !reduce && age < 2.1
        ? Math.max(0, sin((age - (qa ? 0.19 : 0)) * 5.3)) * 0.22
        : 0
    tap = damp(tap, typing && !away && !reduce ? 1 : 0, 12, dt)
    reach = damp(reach, transfer && !away ? 1 : 0, 7, dt)
    root.position.set(side * (1.68 + 1.8 * smoothstep(route, 0.095, 0.535)), 0, 1.65 * along)
    body.position.y = swing * 0.024 + hop + (reduce ? 0 : 0.039 * away * sin(t * 7))
    body.rotation.y = damp(
      body.rotation.y,
      side * (0.83 * away * (1 - along) * (walk ? 1 : -1) - 0.37 * along),
      12,
      dt,
    )
    shade.scale.setScalar(1 - 0.46 * hop)
    head.rotation.y = damp(
      head.rotation.y,
      -side * (reach * 0.54 + (focus ? 0.045 : 0.228)) + (reduce ? 0 : 0.078 * sin(t * 1.56)),
      6,
      dt,
    )
    head.rotation.z = 0.057 * swing + side * (focus ? 0.095 : 0.017)
    head.rotation.x = damp(
      head.rotation.x,
      tap * 0.234 - 0.102 + 0.037 * swing + 0.041 * tap * sin(t * 10),
      9,
      dt,
    )
    const blink = !reduce && (t + (qa ? 1.4 : 0.36)) % (qa ? 3.7 : 4.1) < 0.127
    face(blink ? 'blink' : typing ? 'busy' : 'smile')
    arms.forEach((move, i) => move(reduce ? 0 : t, tap, sides[i] === -side ? reach : 0, away))
  }
}

export function createCrew(scene) {
  const plastic = new T.MeshPhongMaterial({ vertexColors: true, specular: 0xbdb7bc, shininess: 42 })
  const led = new T.MeshBasicMaterial({ vertexColors: true })
  const map = canvasMap(64, 64)
  const ctx = map.image.getContext('2d')
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 32)
  grad.addColorStop(0, '#100821aa')
  grad.addColorStop(1, '#10082100')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)
  const shadow = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  const robots = [false, true].map((qa) => robot(scene, qa, plastic, led, shadow))
  const letter = assembly(scene, led, (put) => {
    put(box(0.33, 0.216, 0.043, 0.021), 0xffe792)
    for (const s of sides)
      put(box(0.186, 0.021, 0.015, 0.007), 0x982e16, s * 0.071, 0.036, 0.023, 0, 0, s * 0.563)
  })
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let last, phase, begin
  return (t, state) => {
    if (phase !== state.phase) {
      phase = state.phase
      begin = t
    }
    const dt = Math.min(0.09, Math.max(0, t - (last ?? t)))
    last = t
    const age = t - begin
    for (const move of robots) move(t, dt, state, age, reduce)
    letter.visible = phase === 'handoff' && !state.walking && age > 0.17
    if (letter.visible) {
      const u = reduce ? 1 : smoothstep(age, 0.24, 1.55)
      letter.position.set(
        lerp(-1.283, 1.283, u),
        1.69 + 1.013 * sin(u * PI) + (reduce ? 0 : 0.042 * sin(6 * t)),
        0.59,
      )
      letter.rotation.z = 0.17 * cos(u * PI)
    }
  }
}
