export const block = (id, kind, y, x = 0) => ({ id, type: 'block', position: { x, y }, data: { kind } })
export const edge = (source, target) => ({ id: source + '-' + target, source, target })
