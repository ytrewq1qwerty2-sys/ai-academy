// Camera coordinates in fractions of the rendered frame. Corner order TL, TR, BR, BL.
export function assess(corners) {
  const xs = corners.map((v) => v.x),
    ys = corners.map((v) => v.y)
  const width = Math.max(...xs) - Math.min(...xs)
  const height = Math.max(...ys) - Math.min(...ys)
  const fill = Math.max(width, height)
  const center = Math.hypot(
    (Math.max(...xs) + Math.min(...xs)) / 2 - 0.5,
    (Math.max(...ys) + Math.min(...ys)) / 2 - 0.5,
  )
  const skew = Math.abs(ys[3] - ys[0] - (ys[2] - ys[1])) / Math.max(0.001, height)
  const cropped = corners.some(
    (v) => v.x < 0.025 || v.x > 0.975 || v.y < 0.025 || v.y > 0.975 || Math.abs(v.z) > 1,
  )
  const score = Math.max(
    0,
    Math.round(100 - Math.abs(fill - 0.72) * 118 - skew * 85 - center * 150 - (cropped ? 50 : 0)),
  )
  const hint = cropped
    ? 'Отойди, чтобы края вошли в кадр'
    : fill < 0.58
      ? 'Приблизь вывеску'
      : fill > 0.86
        ? 'Отдали камеру'
        : skew > 0.12
          ? 'Сними прямо, без перекоса'
          : center > 0.08
            ? 'Смести вывеску к центру'
            : 'Хороший ракурс'
  return { score, hint, good: score >= 80 && !cropped }
}
export function photoReward(state, shot) {
  if (!shot.good || state.photoPaid || state.live?.phase !== 'sent' || !state.completed[0]) return state
  return { ...state, cash: state.cash + 120, photoPaid: true }
}
