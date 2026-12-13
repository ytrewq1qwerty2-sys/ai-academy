import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, load, migrate, validate, settle, KEY, empty, edge } from '../src/save.js'
test('v1 history and credits', () => {
  const s = migrate({ history: [{}], cash: 0, xp: 150 }, true)
  assert.equal(s.cash, 0)
  assert.equal(s.level, 1)
  assert.equal(s.completed[0].stars, 1)
})
test('v2 slots become blocks without guessed permissions or wiring', () => {
  const old = {
    level: 1,
    completed: [{ level: 0, stars: 2 }],
    cash: 20,
    xp: 150,
    boards: { 1: ['dev', 'queue', 'files', 'disk', 'cloud', null] },
    attempts: { 1: 5 },
  }
  const raw = JSON.stringify(old)
  const storage = { getItem: (k) => (k === 'academy-v2' ? raw : null) }
  const s = load(storage)
  assert.equal(s.boards[1].nodes.length, 5)
  assert.equal(s.boards[1].edges.length, 0)
  assert.deepEqual(s.boards[1].nodes[2].data, {
    kind: 'dev',
    skill: 'queue',
    tool: 'files',
    access: 'read',
    mode: undefined,
  })
  assert.equal(s.cash, 20)
  assert.equal(s.attempts[1], 5)
  assert.equal(s.completed[0].stars, 2)
  assert.equal(JSON.stringify(old), raw)
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))), s)
})
test('invalid data cannot replace a save', () => {
  assert.throws(() => load({ getItem: (k) => (k === KEY ? 'bad' : null) }))
  for (const diff of [
    { version: 4 },
    { level: 4 },
    { cash: -1 },
    { boards: { 0: { ...empty(), edges: [edge('out', 'in')] } } },
    { templates: [{ name: 'bad', graph: { nodes: [] } }] },
  ])
    assert.throws(() => validate({ ...fresh(), ...diff }))
})
test('no bankruptcy, no double rewards, better replay retains stars', () => {
  const s = { ...fresh(), cash: 0 }
  assert.equal(settle(s, 0, { ok: false }), s)
  const won = settle(s, 0, { ok: true, cost: 1200, stars: 2 })
  assert.equal(won.cash, 800)
  const replay = settle(won, 0, { ok: true, cost: 950, stars: 3 })
  assert.equal(replay.cash, 800)
  assert.equal(replay.xp, 150)
  assert.equal(replay.completed[0].stars, 3)
})
