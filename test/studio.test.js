import { test } from 'node:test'
import assert from 'node:assert/strict'
import { start, design, inspect } from '../src/studio.js'
import { validate, fresh } from '../src/save.js'
test('preview respects the price and composition in the brief', () => {
  assert(!design('Двойной смэш 490').ready)
  assert(!design('Фото справа 490').ready)
  assert(!design('Бургер справа 400').ready)
  assert(design('Помести бургер справа. Цена 490 ₽').ready)
})
test('an agent needs a procedure, a scoped tool and an independent reviewer', () => {
  const d = {
    ...start,
    phase: 'review',
    prompt: 'Смэш справа 490',
    secure: true,
    files: true,
    server: true,
    vault: true,
    secret: 'new',
    access: 'write',
    qa: 'read',
    tested: true,
  }
  assert.equal(inspect(d).test.processed, 50)
  for (const gate of ['session', 'validator']) {
    const fixed = { ...d, gate }
    const result = inspect(fixed)
    assert(result.ready)
    assert.equal(result.test.processed, 1)
    assert(!inspect({ ...fixed, secure: false }).ready)
    assert(!inspect({ ...fixed, qa: 'write' }).ready)
    assert(!inspect({ ...fixed, access: 'admin' }).ready)
    assert.deepEqual(validate({ ...fresh(), live: fixed }).live, fixed)
  }
  assert.throws(() => validate({ ...fresh(), live: { ...d, prompt: {} } }))
})
test('a second server spreads load but does not bypass permission checks', () => {
  const d = {
    ...start,
    phase: 'review',
    prompt: 'Смэш справа 490',
    secure: true,
    files: true,
    server: true,
    vault: true,
    secret: 'new',
    gate: 'session',
    access: 'write',
    qa: 'read',
    tested: true,
  }
  const before = inspect(d).test
  const after = inspect(d, true).test
  assert.equal(after.load, Math.ceil(before.load * 0.75))
  assert.equal(after.cost, before.cost)
  assert(!inspect({ ...d, gate: 'none' }, true).ready)
  assert.throws(() => validate({ ...fresh(), boost: 'false' }))
})
import { assess, photoReward } from '../src/photo.js'
test('photography rewards a framed live ad only once', () => {
  const points = [
    [0.14, 0.32],
    [0.86, 0.32],
    [0.86, 0.68],
    [0.14, 0.68],
  ].map(([x, y]) => ({ x, y, z: 0.99 }))
  const best = assess(points)
  assert.equal(best.score, 100)
  assert(!assess(points.map((v) => ({ ...v, x: v.x + 0.2 }))).good)
  const state = fresh()
  assert.equal(photoReward(state, best), state)
  const paid = photoReward(
    { ...state, completed: [{ level: 0, stars: 3 }], live: { phase: 'sent' } },
    best,
  )
  assert.equal(paid.cash, 2120)
  assert.equal(photoReward(paid, best), paid)
})

test('Skill, permissions, routing and key rotation are independent', () => {
  const d = {
    ...start,
    phase: 'review',
    prompt: 'Смэш справа 490',
    secure: true,
    files: true,
    access: 'write',
    server: true,
    vault: true,
    gate: 'session',
    secret: 'new',
    qa: 'read',
    tested: true,
  }
  for (const change of [
    { files: false },
    { server: false },
    { vault: false },
    { secret: 'exposed' },
    { secret: 'revoked' },
  ])
    assert(!inspect({ ...d, ...change }).ready)
  const { files, server, vault, secret, ...old } = d
  const migrated = validate({ ...fresh(), live: old }).live
  assert.equal(migrated.phase, 'route')
  assert(!inspect(migrated).ready)
  assert.equal(validate({ ...fresh(), live: { ...old, phase: 'sent' } }).live.phase, 'sent')
  assert.throws(() => validate({ ...fresh(), live: { ...d, secret: 'fake' } }))
})
