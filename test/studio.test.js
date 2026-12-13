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
