import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalog, missions, simulate, canLink, price } from '../src/engine.js'

const edge = (source, target) => ({ id: source + '_' + target, source, target })
const agent = (kind, skill, tool, access = 'read') => ({ kind, skill, tool, access })
function chain(...parts) {
  const nodes = ['input', ...parts, 'output'].map((part, i) => {
    const [kind, mode] = typeof part === 'string' ? part.split('.') : []
    const data = kind ? { kind, mode } : { ...part }
    return { id: data.kind, type: 'block', position: { x: 0, y: i * 100 }, data }
  })
  return { nodes, edges: nodes.slice(1).map((n, i) => edge(nodes[i].id, n.id)) }
}
function passed(graph, index, incident = true) {
  const result = simulate(graph, index, incident)
  assert.deepEqual(result.errors, [])
  assert.ok(result.ok)
  assert.ok(result.cost >= price(graph))
  assert.ok(result.stars >= 1 && result.stars <= 3)
  assert.equal(result.steps.at(-1).id, 'output')
  return result
}
function failed(graph, index, id, incident = true) {
  const result = simulate(graph, index, incident)
  assert.equal(result.ok, false)
  assert.equal(result.stars, 0)
  assert.ok(
    result.errors.some((e) => e.id === id),
    JSON.stringify(result.errors),
  )
  return result
}

const engineer = agent('dev', 'secure', 'files', 'write')
const operator = agent('ops', 'queue', 'logs')
const retoucher = agent('ai', 'route', 'logs')
const reviewer = agent('qa', 'review', 'git')
const payments = agent('ops', 'secure', 'logs')
const author = agent('dev', undefined, 'git', 'write')
const examples = [
  [engineer, 'cloud', 'image'],
  [operator, 'disk.outbox', 'cloud'],
  [retoucher, 'hybrid'],
  ['repo', reviewer],
  ['hook', payments, 'cloud'],
  [author, 'repo', reviewer, 'cloud'],
]
const repairs = ['cloud.guard', 'cloud.dedup', 'hybrid.split', 'repo.scope', 'hook.once', 'cloud.gate']
const alternatives = [
  [agent('ai', 'secure', 'browser'), 'cloud', 'validator', 'image'],
  [agent('dev', 'queue', 'files', 'write'), 'buffer.once', 'cloud'],
  [agent('dev', 'route', 'files', 'write'), 'hybrid.split'],
  ['repo', 'approval', agent('dev', 'review', 'git')],
  ['hook', agent('dev', 'secure', 'browser'), 'cloud.dedup'],
  [author, 'repo', reviewer, 'approval', 'cloud'],
]
for (const [index, mission] of missions.entries()) {
  test(mission.title + ' — nominal run, replayable incident and two valid repairs', () => {
    const graph = chain(...examples[index])
    const saved = structuredClone(graph)
    passed(graph, index, false)
    const result = simulate(graph, index, true)
    assert.equal(result.ok, false)
    assert.deepEqual(result, simulate(graph, index, true))
    assert.deepEqual(graph, saved)
    const repair = repairs[index]
    graph.nodes.find((n) => n.id === repair.split('.')[0]).data.mode = repair.split('.')[1]
    const first = passed(graph, index)
    const second = passed(chain(...alternatives[index]), index)
    assert.notEqual(first.cost, second.cost)
    assert.ok(first.cost <= mission.budget && mission.budget < mission.reward)
    for (const kind of mission.kit) assert.ok(['service', 'agent'].includes(catalog[kind].group))
  })
}
test('first contract — operation costs, detailed rendering and optional art direction', () => {
  const easy = passed(chain(engineer, 'cloud.guard', 'image'), 0)
  assert.equal(easy.cost, 300 + 100 + 100 + 200 + 35 + 250 + 45 + 18)
  const detail = passed(chain(engineer, 'cloud.guard', 'image.detail'), 0)
  assert.ok(detail.cost > easy.cost && detail.quality > easy.quality && detail.time > easy.time)
  const art = passed(chain(agent('design', 'prompt', 'files'), engineer, 'cloud.guard', 'image'), 0)
  assert.ok(art.quality > easy.quality)
})
test('key exposure and bypasses are detected even when all required nodes are present', () => {
  const unsafe = failed(chain(engineer, 'image', 'cloud.guard'), 0, 'image')
  assert.equal(unsafe.security, 0)
  const graph = chain(engineer, 'cloud.guard', 'image')
  graph.edges.push(edge('dev', 'image'))
  failed(graph, 0, 'image')
  const bypass = chain(engineer, 'cloud.guard', 'image')
  bypass.edges.push(edge('input', 'output'))
  failed(bypass, 0, 'output')
  failed(chain('cloud.guard', 'image', engineer), 0, 'image')
  failed(chain(engineer, 'cloud', 'image', 'validator'), 0, 'image')
})
test('skill cannot replace tool access. Excessive access and incompatible assignments fail', () => {
  for (const override of [
    { tool: undefined },
    { skill: undefined },
    { access: 'read' },
    { access: 'admin' },
    { skill: 'prompt' },
  ]) {
    failed(chain({ ...engineer, ...override }, 'cloud.guard', 'image'), 0, 'dev')
  }
  failed(chain({ ...operator, access: 'write' }, 'disk.outbox', 'cloud.dedup'), 1, 'ops')
  failed(chain('secure', 'cloud.guard', 'image'), 0, 'secure')
})
test('delivery requires durable local state before transfer; files alone are insufficient', () => {
  failed(chain(operator, 'disk', 'cloud.dedup'), 1, 'cloud')
  failed(chain(operator, 'cloud.dedup', 'disk.outbox'), 1, 'cloud')
  const graph = chain(operator, 'buffer', 'cloud.dedup')
  const nominal = passed(graph, 1, false)
  const storm = passed(graph, 1)
  assert.equal(storm.cost - nominal.cost, 6)
})
test('router partitions the batch, preserving the total even if nodes are stored out of order', () => {
  const graph = chain(retoucher, 'router', 'local')
  graph.nodes.unshift({ id: 'image', data: { kind: 'image' } })
  graph.edges.push(edge('router', 'image'), edge('image', 'output'))
  const basic = passed(graph, 2, false)
  const full = passed(graph, 2)
  assert.equal(full.cost - basic.cost, 1500)
  assert.equal(full.cost, price(graph) + 2000 + 23)
  assert.equal(full.time, basic.time - 2) // Both branches run in parallel.
  graph.edges.pop()
  failed(graph, 2, 'image')
})
test('all-cloud and local-only batches have different failure modes', () => {
  const costly = failed(chain(retoucher, 'hybrid.remote'), 2, 'hybrid')
  const poor = failed(chain(retoucher, 'hybrid.local'), 2, 'hybrid')
  assert.ok(costly.cost > 8000 && poor.quality === 80 && costly.quality > poor.quality)
})
test('signature validation, QA, and review must happen before the protected action', () => {
  failed(chain('hook.raw', payments, 'cloud.dedup'), 4, 'hook')
  failed(chain(payments, 'hook.once', 'cloud'), 4, 'ops')
  failed(chain('approval', 'repo', reviewer), 3, 'output')
  failed(chain(author, 'repo', 'cloud.gate', reviewer), 5, 'cloud')
  failed(chain(author, 'repo', 'approval', reviewer, 'cloud'), 5, 'cloud')
})
test('ports disallow cycles, duplicate links, bad directions and missing targets', () => {
  const graph = chain(engineer, 'cloud', 'image')
  for (const [from, to] of [
    ['image', 'dev'],
    ['dev', 'cloud'],
    ['output', 'dev'],
    ['input', 'input'],
    ['dev', 'input'],
    ['input', 'nope'],
  ]) {
    assert.equal(canLink(graph, from, to), false)
  }
  assert.equal(canLink(graph, 'dev', 'image'), true)
  graph.edges.push(edge('image', 'dev'))
  failed(graph, 0, 'dev')
  failed({ nodes: [], edges: [] }, 0, undefined)
})
test('sandbox validates links independently of campaign requirements', () => {
  const graph = chain('local', 'approval')
  passed(graph, -1, false)
  graph.edges.push(edge('input', 'local'))
  failed(graph, -1, 'input')
})
test('a different service cannot forge the requested result', () => {
  for (const index of missions.keys()) {
    for (const [kind, entry] of Object.entries(catalog)) {
      if (entry.group === 'service') assert.equal(simulate(chain(kind), index, true).ok, false, kind)
    }
  }
  failed(chain(operator, 'disk.outbox', 'hook.once', 'cloud'), 1, 'cloud')
  failed(chain('hook', payments, 'buffer.once', 'cloud'), 4, 'cloud')
})
test('sandbox stress injects a duplicate. All paths must handle it.', () => {
  const graph = chain('cloud')
  passed(graph, -1, false)
  failed(graph, -1, 'output')
  graph.nodes[1].data.mode = 'dedup'
  passed(graph, -1)
  graph.edges.push(edge('input', 'output'))
  failed(graph, -1, 'output')
})
