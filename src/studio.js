import { simulate } from './engine.js'
import { block, edge } from './blocks.js'

export const start = {
  phase: 'order',
  paid: false,
  files: false,
  server: false,
  vault: false,
  secret: 'exposed',
  prompt: '',
  access: 'read',
  secure: false,
  gate: 'none',
  qa: 'none',
  tested: false,
}
export function design(text) {
  const price = text.match(/(?:^|\D)(\d{2,4})(?=\D|$)/)?.[1]
  const burger = /бургер|см[еэ]ш(?![аеи])|сма[шж]|burger|smash/i.test(text)
  const right =
    /(справа|вправ|правой|right)/i.test(text) &&
    !/(цена|стоимость)\s*(?:\d+\s*₽?\s*)?справа|бургер слева|смэш слева|фото слева/i.test(text)
  const title = /двойн|double/i.test(text) ? 'Двойной' : 'Бургер'
  return { price, burger, right, title, ready: burger && price === '490' && right }
}
export function buildScene(d) {
  const kinds = [
    'input',
    'dev',
    ...(d.server ? ['cloud'] : []),
    ...(d.gate === 'validator' ? ['validator'] : []),
    'image',
    'output',
  ]
  const nodes = kinds.map((kind, i) => {
    const n = block('live_' + kind, kind, 120 * i)
    if (kind === 'dev')
      Object.assign(n.data, {
        tool: d.files ? 'files' : '',
        access: d.access,
        skill: d.secure ? 'secure' : '',
      })
    if (kind === 'cloud') n.data.mode = d.gate === 'session' ? 'guard' : 'vault'
    return n
  })
  return { nodes, edges: nodes.slice(1).map((n, i) => edge(nodes[i].id, n.id)) }
}
export function inspect(d, boost = false) {
  const graph = buildScene(d)
  const test = simulate(graph, 0, true, boost)
  const allowed =
    d.files && d.server && d.vault && d.secret === 'new' && d.qa === 'read' && d.access === 'write'
  return { graph, test, allowed, ready: allowed && test.ok && design(d.prompt).ready }
}
export function readScene(d) {
  if (
    !d ||
    ![
      'order',
      'alarm',
      'assign',
      'route',
      'chat',
      'draft',
      'code',
      'handoff',
      'review',
      'sent',
    ].includes(d.phase) ||
    typeof d.prompt !== 'string' ||
    d.prompt.length > 240 ||
    !['read', 'write', 'admin'].includes(d.access) ||
    typeof d.secure !== 'boolean' ||
    !['none', 'session', 'validator'].includes(d.gate) ||
    !['none', 'read', 'write'].includes(d.qa) ||
    typeof d.tested !== 'boolean'
  )
    throw Error('Повреждена сцена')
  // Studio 0.5 coupled Secure API and server placement. Keep completed contracts intact.
  if (!('secret' in d)) {
    d = {
      ...d,
      files: true,
      server: d.secure,
      vault: d.secure,
      secret: d.phase === 'sent' ? 'new' : 'exposed',
    }
    if (['review', 'handoff'].includes(d.phase)) d = { ...d, phase: 'route', tested: false }
  }
  if (d.paid === undefined) d = { ...d, paid: false }
  if (
    ![d.paid, d.files, d.server, d.vault].every((v) => typeof v === 'boolean') ||
    !['exposed', 'revoked', 'new'].includes(d.secret) ||
    (d.secret === 'new' && !(d.server && d.vault))
  )
    throw Error('Повреждены настройки API')
  return Object.fromEntries(Object.keys(start).map((key) => [key, d[key]]))
}
