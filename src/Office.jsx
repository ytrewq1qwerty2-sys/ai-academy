import React, { useEffect, useRef, useState } from 'react'
import {
  Camera,
  Download,
  Minus,
  Plus,
  Building2,
  Cpu,
  Laptop,
  Volume2,
  VolumeX,
  Focus,
  ArrowRight,
  PersonStanding,
  ChevronLeft,
  Airplay,
  Bot,
  Scan,
  ChevronRight,
  Minimize2,
  Maximize2,
} from 'lucide-react'
import { photoReward } from './photo.js'
import './office.css'

let visited = false
function useSound() {
  const ctx = useRef(null)
  const [sound, enable] = useState(false)
  useEffect(
    () => () => {
      ctx.current?.close()
    },
    [],
  )
  function tone(index) {
    const c = ctx.current
    if (!c || c.state !== 'running') return
    for (const [j, key] of (index === 3 ? [0, 4, 7, 12] : [index, index + 7]).entries()) {
      const wave = c.createOscillator(),
        gain = c.createGain(),
        t = c.currentTime + 0.087 * j
      wave.frequency.value = 294 * Math.pow(2, key / 12)
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.055, t + 0.016)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.39)
      wave.connect(gain)
      gain.connect(c.destination)
      wave.start(t)
      wave.stop(t + 0.4)
    }
  }
  function toggle() {
    if (sound) {
      ctx.current?.close()
      ctx.current = null
      enable(false)
      return
    }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    const c = new AC()
    ctx.current = c
    enable(true)
    c.resume().then(() => tone(4))
  }
  return { sound, toggle, tone }
}
const views = {
  chat: 'desk',
  draft: 'desk',
  code: 'codex',
  handoff: 'room',
  review: 'desk',
  sent: 'city',
}
const labels = {
  codex: 'Codex',
  qa: 'Луми',
  city: 'Город',
  room: 'Студия',
  server: 'Сервер',
  desk: 'Ноутбук',
}
const tasks = {
  chat: 'Открыть ноутбук',
  draft: 'Проверить макет',
  code: 'Настроить Codex',
  handoff: 'Передать задачу',
  review: 'Забрать отчёт',
  sent: 'Посмотреть заказ',
}
const stations = [
  ['codex', Bot],
  ['qa', Scan],
  ['desk', Laptop],
  ['server', Cpu],
  ['city', Building2],
]

export default function Office({
  s,
  set,
  d,
  working,
  passed,
  show,
  brief,
  openGraph,
  lab,
  children,
  fallback,
  other = false,
}) {
  const canvas = useRef(null),
    live = useRef({}),
    click = useRef(null)
  const [failed, fail] = useState(false),
    [ready, started] = useState(false)
  const [mode, choose] = useState('room'),
    [walking, walk] = useState(false),
    [rev, refresh] = useState(0)
  const [expanded, expand] = useState(false)
  const { sound, tone, toggle } = useSound()
  const [shot, preview] = useState(null),
    [guide, rate] = useState(null),
    [zoom, lens] = useState({}),
    [shutter, shoot] = useState(0)
  const task = mode === 'task',
    photo = mode === 'photo'
  function onShot(score, url) {
    if (!url) {
      rate(score)
      return
    }
    preview({
      ...score,
      url,
      bonus: score.good && !s.photoPaid && d.phase === 'sent' && !!s.completed[0],
    })
    set((prev) => photoReward(prev, score))
    tone(score.good ? 3 : -3)
  }
  const focus = photo
    ? 'city'
    : task
      ? working === 'review'
        ? 'qa'
        : working === 'code'
          ? 'codex'
          : views[d.phase]
      : mode
  const phase = d.phase
  live.current = {
    ...d,
    scout: !!s.scout,
    photo,
    shutter,
    zoomEvent: zoom.id,
    factor: zoom.factor,
    onShot,
    closeUp: task,
    focus,
    walking,
    working,
    passed,
    boost: !!s.boost,
    skipIntro: visited || other,
    cameraKey: focus + rev + walking,
  }
  function select(next) {
    if (working) return
    tone(next === 'room' ? 0 : 5)
    preview(null)
    rate(null)
    lens({})
    shoot(0)
    walk(false)
    choose(next)
    refresh((x) => x + 1)
    expand(false)
  }
  function play() {
    if (other) {
      brief()
      return
    }
    select('task')
  }
  click.current = (id) => {
    if (id === 'desk') {
      if (task) show(['code', 'handoff'].includes(phase) ? 'diff' : 'screen')
      else play()
      return
    }
    if (other && ['codex', 'qa'].includes(id) && id === mode) {
      select('room')
      return
    }
    if (id === mode && ['qa', 'codex'].includes(id)) {
      show(id)
      return
    }
    select(id)
  }
  useEffect(() => {
    let released = false,
      dispose
    if (failed) return
    import('./world.js')
      .then(({ startWorld }) => {
        if (released) return
        dispose = startWorld(
          canvas.current,
          () => live.current,
          (id) => click.current(id),
          (e) => {
            e.preventDefault()
            fail(true)
          },
        )
        visited = true
        started(true)
      })
      .catch((error) => {
        console.warn('3D временно недоступно', error)
        if (!released) fail(true)
      })
    return () => {
      released = true
      dispose?.()
    }
  }, [failed])
  useEffect(() => {
    if (task && !working) tone(phase === 'sent' ? 3 : phase === 'review' && !passed ? -7 : 4)
  }, [phase])
  useEffect(() => {
    if (!failed) return
    choose('task')
  }, [failed])
  const mission = s.boards[s.level] ? 'Продолжить сборку' : 'Открыть контракт'
  const member = mode === 'codex' || mode === 'qa'
  if (failed)
    return (
      <>
        {fallback}
        {children}
      </>
    )
  return (
    <div
      className={
        'office ' + (task ? 'working ' : '') + (expanded ? 'explore ' : '') + (other ? 'district ' : '')
      }
      data-focus={focus}
    >
      <div className="viewport">
        <canvas ref={canvas} aria-label="Трёхмерная студия" role="img" />
        {!ready && <div className="loading">Загружаю студию…</div>}
        <div className="heads">
          <button className="glass" aria-label="Общий вид" onClick={() => select('room')}>
            {task || mode !== 'room' ? <ChevronLeft /> : <Focus />}
          </button>
          <button className="glass money" onClick={brief}>
            <span>{other ? 'Моя студия' : 'Burger Lab'}</span>
            <b>{s.cash.toLocaleString('ru-RU')} ₡</b>
          </button>
          <button className="glass" aria-pressed={sound} aria-label="Звук" onClick={toggle}>
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          {!task && !photo && (
            <button
              className="glass"
              aria-label={expanded ? 'Вернуть управление' : 'Осмотреться'}
              onClick={() => expand(!expanded)}
            >
              {expanded ? <Minimize2 /> : <Maximize2 />}
            </button>
          )}
        </div>
        {photo && (
          <div className="viewfinder">
            {shot ? (
              <img alt="Снимок вывески" src={shot.url} />
            ) : (
              <>
                <div className="gridlines" />
                <div className="shutter">
                  <button
                    className="glass"
                    aria-label="Отдалить"
                    onClick={() => lens({ id: performance.now(), factor: 1.12 })}
                  >
                    <Minus />
                  </button>
                  <button
                    className="release"
                    aria-label="Сделать снимок"
                    onClick={() => shoot((v) => v + 1)}
                  >
                    <Camera />
                  </button>
                  <button
                    className="glass"
                    aria-label="Приблизить"
                    onClick={() => lens({ id: performance.now(), factor: 0.88 })}
                  >
                    <Plus />
                  </button>
                </div>
              </>
            )}
          </div>
        )}
        {!task && !expanded && !photo && (
          <div className="stations">
            {stations.map(([id, Icon]) => (
              <button key={id} aria-pressed={mode === id} onClick={() => select(id)}>
                <Icon size={18} />
                {labels[id]}
              </button>
            ))}
          </div>
        )}
        {task && (
          <button
            className="enlarge glass"
            aria-label="Превью"
            onClick={() => show(['code', 'handoff'].includes(phase) ? 'diff' : 'screen')}
          >
            <Airplay size={18} />
          </button>
        )}
      </div>
      {!expanded &&
        (task ? (
          children
        ) : (
          <div className="job">
            {mode === 'room' && (
              <>
                <div className="jobtitle">
                  <span>
                    {other ? 'Моя студия' : phase === 'sent' ? 'Заказ выполнен' : 'Заказ · Burger Lab'}
                  </span>
                  <button onClick={s.boards[s.level] ? openGraph : brief}>
                    {mission}
                    <ChevronRight size={15} />
                  </button>
                </div>
                {!other && (
                  <button className="primary" onClick={play}>
                    <Laptop size={19} />
                    {tasks[phase]}
                    <ArrowRight size={18} />
                  </button>
                )}
                {other && (
                  <button className="primary" onClick={lab}>
                    Вернуться в Burger Lab
                  </button>
                )}
              </>
            )}
            {member && (
              <>
                <div className="jobtitle">
                  <button onClick={() => (other ? select('room') : show(mode))}>
                    {mode === 'codex' ? 'Codex · разработка' : 'Луми · проверка'}
                    <ChevronRight size={15} />
                  </button>
                  <button onClick={() => walk(!walking)}>
                    <PersonStanding size={18} />
                    {walking ? 'К столу' : 'Позвать'}
                  </button>
                </div>
                <button className="primary" onClick={play}>
                  {other ? 'Текущий заказ' : tasks[phase]}
                  <ArrowRight size={18} />
                </button>
              </>
            )}
            {mode === 'city' && (
              <>
                <div className="jobtitle">
                  <span>Point TV · {phase === 'sent' ? 'В эфире' : 'Проба'}</span>
                  <button onClick={play}>
                    {other ? 'Заказ' : tasks[phase]}
                    <ChevronRight size={16} />
                  </button>
                </div>
                <button className="primary" onClick={() => select('photo')}>
                  <Camera size={19} />
                  Снять вывеску{phase === 'sent' && !s.photoPaid ? ' · +120 ₡' : ''}
                </button>
              </>
            )}
            {photo && (
              <>
                {shot ? (
                  <>
                    <div className="jobtitle">
                      <span>
                        {shot.score}/100 · {shot.bonus ? '+120 ₡' : shot.hint}
                      </span>
                      <a href={shot.url} download="Point-TV.jpg" aria-label="Скачать фото">
                        <Download size={18} />
                      </a>
                    </div>
                    <button className="primary" onClick={() => preview(null)}>
                      Снять ещё
                    </button>
                  </>
                ) : (
                  <>
                    <div className="jobtitle">
                      <span>
                        {guide
                          ? 'Пиксель · ' + guide.score + '/100 · ' + guide.hint
                          : 'Заполни ¾ кадра · цель 80/100'}
                      </span>
                    </div>
                    {s.scout ? (
                      <button className="primary" onClick={() => select('city')}>
                        Вернуться в город
                      </button>
                    ) : (
                      <button
                        className="primary"
                        disabled={s.cash < 180}
                        onClick={() => {
                          set((prev) =>
                            prev.scout || prev.cash < 180
                              ? prev
                              : { ...prev, scout: true, cash: prev.cash - 180 },
                          )
                          tone(3)
                        }}
                      >
                        Нанять Пикселя · подсказки за 180 ₡
                      </button>
                    )}
                  </>
                )}
              </>
            )}
            {mode === 'server' && (
              <>
                <div className="jobtitle">
                  <span>
                    {s.boost ? '2 стойки · нагрузка −25%' : '1 стойка · расширение −25% нагрузки'}
                  </span>
                </div>
                {!s.boost ? (
                  <button
                    className="primary"
                    disabled={s.cash < 350}
                    onClick={() => {
                      tone(3)
                      set((prev) =>
                        prev.boost || prev.cash < 350
                          ? prev
                          : { ...prev, boost: true, cash: prev.cash - 350 },
                      )
                    }}
                  >
                    Установить вторую · 350 ₡
                  </button>
                ) : (
                  <button className="primary" onClick={() => select('room')}>
                    Вернуться к команде
                  </button>
                )}
              </>
            )}
          </div>
        ))}
    </div>
  )
}
