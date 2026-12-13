import { block, edge } from './blocks.js'
export { block, edge }
import { readScene } from './studio.js'
import { catalog, missions, canLink } from './engine.js'
export const KEY = 'academy-v3'
export const empty = () => ({
  nodes: [block('in', 'input', 0), block('out', 'output', 480)],
  edges: [],
})
export function fresh() {
  return {
    version: 3,
    level: 0,
    cash: 2000,
    xp: 0,
    completed: [],
    boards: {},
    attempts: {},
    incidents: {},
    templates: [],
    theme: 'dark',
    rep: 0,
  }
}
export function migrate(old, v1 = false) {
  const s = fresh()
  if (!old || typeof old !== 'object') throw Error('Нет данных')
  for (const k of ['cash', 'xp']) if (Number.isFinite(old[k])) s[k] = Math.max(0, old[k])
  s.completed = v1
    ? (old.history || []).slice(0, 3).map((_, level) => ({ level, stars: 1 }))
    : old.completed || []
  s.level = Math.min(old.level ?? s.completed.length, missions.length - 1)
  s.attempts = old.attempts || {}
  for (const [k, b] of Object.entries(old.boards || {})) {
    const g = empty()
    for (const i of [0, 3, 4, 5]) {
      if (!catalog[b[i]]) continue
      const n = block('b' + i, b[i], (g.nodes.length - 1) * 120)
      if (!i) {
        const def = catalog[b[i]]
        if (def.skills?.includes(b[1])) n.data.skill = b[1]
        if (def.tools?.includes(b[2])) Object.assign(n.data, { tool: b[2], access: 'read' })
      }
      g.nodes.push(n)
    }
    g.nodes[1].position.y = (g.nodes.length - 1) * 120
    s.boards[k] = g
  }
  return validate(s)
}
function check(ok) {
  if (!ok) throw Error('Повреждённое или несовместимое сохранение')
}
function validGraph(g) {
  check(
    Array.isArray(g.nodes) && Array.isArray(g.edges) && g.nodes.length <= 100 && g.edges.length <= 500,
  )
  const ids = new Set()
  const nodes = g.nodes.map(({ id, data, position }) => {
    const { x, y } = position,
      { kind, skill, tool, mode, access } = data
    check(
      typeof id === 'string' &&
        /^[a-zA-Z0-9_]{1,60}$/.test(id) &&
        !ids.has(id) &&
        !(id in Object.prototype),
    )
    ids.add(id)
    check(Number.isFinite(x) && Number.isFinite(y) && Math.abs(x) + Math.abs(y) < 1e6)
    check(typeof kind === 'string' && Object.hasOwn(catalog, kind))
    const def = catalog[kind]
    check(['io', 'agent', 'service'].includes(def.group))
    check(!skill || def.skills?.includes(skill))
    check(!tool || def.tools?.includes(tool))
    check(!mode || (typeof mode === 'string' && Object.hasOwn(def.modes || {}, mode)))
    check(!access || ['read', 'write', 'admin'].includes(access))
    return { id, type: 'block', position: { x, y }, data: { kind, skill, tool, mode, access } }
  })
  for (const k of ['input', 'output']) check(nodes.filter((n) => n.data.kind === k).length === 1)
  const graph = { nodes, edges: [] }
  for (const { source, target } of g.edges) {
    check(ids.has(source) && ids.has(target) && canLink(graph, source, target))
    graph.edges.push(edge(source, target))
  }
  return graph
}
export function validate(s) {
  for (const key of ['boost', 'scout', 'photoPaid'])
    check(s[key] === undefined || typeof s[key] === 'boolean')
  if (s.live !== undefined) s.live = readScene(s.live)
  const num = (n) => Number.isSafeInteger(n) && n >= 0 && n < 1e12
  const level = (n) => num(n) && n < missions.length
  check(
    s.version === 3 &&
      level(s.level) &&
      num(s.cash) &&
      num(s.rep) &&
      num(s.xp) &&
      ['dark', 'light'].includes(s.theme),
  )
  check(
    Array.isArray(s.completed) &&
      s.completed.length <= missions.length &&
      s.level <= s.completed.length,
  )
  s.completed.forEach(({ level, stars }, i) => check(i === level && [1, 2, 3].includes(stars)))
  for (const key of ['boards', 'attempts', 'incidents']) {
    check(s[key] && typeof s[key] === 'object' && !Array.isArray(s[key]))
    for (const [k, v] of Object.entries(s[key])) {
      check((level(+k) && String(+k) === k) || k === 'lab')
      if (key === 'boards') s.boards[k] = validGraph(v)
      else check(key === 'attempts' ? num(v) : typeof v === 'boolean')
    }
  }
  check(Array.isArray(s.templates) && s.templates.length <= 20)
  s.templates = s.templates.map((t) => {
    check(typeof t.name === 'string' && t.name.length <= 60)
    return { name: t.name, graph: validGraph(t.graph) }
  })
  return s
}
export function load(storage) {
  for (const key of [KEY, 'academy-v2', 'academy-v1']) {
    const raw = storage.getItem(key)
    if (raw !== null)
      return key === KEY ? validate(JSON.parse(raw)) : migrate(JSON.parse(raw), key === 'academy-v1')
  }
  return fresh()
}
export function settle(s, i, result) {
  if (!result.ok || i > s.completed.length) return s
  const first = i === s.completed.length
  const completed = s.completed.slice()
  completed[i] = { level: i, stars: Math.max(result.stars, completed[i]?.stars || 0) }
  return {
    ...s,
    completed,
    cash: s.cash + (first ? missions[i].reward - result.cost : 0),
    xp: s.xp + (first ? 150 : 0),
    rep: s.rep + (first ? result.stars : 0),
  }
}
