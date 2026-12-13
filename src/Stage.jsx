import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Building2,
  Check,
  KeyRound,
  ChevronRight,
  ShieldAlert,
  Server,
  Monitor,
  Box,
} from 'lucide-react'
import { missions } from './engine'
import './stage.css'

export function Slide({ onPass }) {
  const start = useRef(null),
    [x, set] = useState(0)
  return (
    <button
      className="transfer"
      onClick={onPass}
      onPointerDown={(e) => {
        start.current = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (start.current !== null)
          set(Math.max(0, Math.min(e.clientX - start.current, e.currentTarget.clientWidth - 56)))
      }}
      onPointerUp={() => {
        start.current = null
        set(0)
        if (x > 80) onPass()
      }}
      onPointerCancel={() => {
        start.current = null
        set(0)
      }}
    >
      <b style={{ transform: 'translateX(' + x + 'px)' }}>
        <ArrowRight />
      </b>
      Передать Codex
      <ChevronRight />
    </button>
  )
}

function Route({ d, patch, show, say }) {
  const [x, shift] = useState(0),
    start = useRef(null),
    dragged = useRef(false)
  function connect() {
    patch({ server: true })
    navigator.vibrate?.(12)
  }
  return (
    <>
      <svg className="pipes" viewBox="0 0 360 400" preserveAspectRatio="none">
        <path
          className={d.server ? 'flow' : ''}
          d="M142 90 H254 Q270 90 270 106 V150 M270 252 V307 Q270 323 254 323 H145"
        />
        <path className={d.server ? '' : 'flow leak'} d="M102 138 V276" />
      </svg>
      {['Браузер', 'Backend', 'API'].map((name, j) => {
        const Icon = [Monitor, Server, Box][j]
        return (
          <button
            key={j}
            className={'machine m' + j}
            onClick={() => {
              if (j === 1 && !d.server) connect()
              else if (j === 2 && !d.server)
                say('Прямой вызов передаёт ключ через браузер. Найди доверенный узел.')
              else show('diff')
            }}
          >
            <Icon />
            <b>0{j + 1}</b>
            {name}
          </button>
        )
      })}
      <button
        className={'token ' + (d.server ? 'safe' : '')}
        aria-label="Вызов API"
        onClick={() => {
          if (!dragged.current) show('diff')
        }}
        onPointerDown={(e) => {
          dragged.current = false
          start.current = e.clientX
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (start.current !== null && !d.server)
            shift(Math.max(0, Math.min(e.clientX - start.current, 240)))
        }}
        onPointerUp={(e) => {
          start.current = null
          shift(0)
          if (x > 5) {
            dragged.current = true
            const box = e.currentTarget.parentElement.querySelector('.m1').getBoundingClientRect()
            if (
              e.clientX >= box.left &&
              e.clientX <= box.right &&
              e.clientY >= box.top &&
              e.clientY <= box.bottom
            )
              connect()
            else say('Маршрут не изменился. Отпусти вызов на сервере.')
          }
        }}
        onPointerCancel={() => {
          start.current = null
          shift(0)
        }}
        style={{ transform: 'translateX(' + x + 'px)' }}
      >
        {d.server ? <Check /> : <KeyRound />}
      </button>
    </>
  )
}

export default function Stage({
  s,
  d,
  working,
  brief,
  city,
  show,
  step,
  patch,
  say,
  children,
  screen,
}) {
  const phase = d.phase,
    route = phase === 'route',
    portrait = ['alarm', 'code', 'review', 'handoff'].includes(phase),
    assign = phase === 'assign'
  const id = route ? 2 : portrait ? 1 : 0
  const ref = useRef(),
    state = useRef(),
    [fallback, fail] = useState(false)
  state.current = {
    phase: phase === 'handoff' ? 'review' : phase,
    working,
    active: route ? d.server : phase === 'code' || working === 'code',
  }
  useEffect(() => {
    let dead = false,
      dispose
    import('./stage.js')
      .then(({ studio }) => {
        if (!dead) dispose = studio(ref.current, id, state)
      })
      .catch(() => {
        if (!dead) fail(true)
      })
    return () => {
      dead = true
      dispose?.()
    }
  }, [id])
  const label = s.level
    ? s.boards[s.level]
      ? 'В работе'
      : 'Контракт'
    : working
      ? 'В работе'
      : {
          order: 'Новый заказ',
          chat: 'Бриф',
          draft: 'Макет',
          alarm: 'Отчёт Луми',
          assign: 'Инцидент',
          code: 'Настройка Codex',
          route: 'Маршрут API',
          handoff: 'Проверка',
          review: 'Отчёт QA',
          sent: 'Заказ принят',
        }[phase]
  const bubble = s.level
    ? 'Открыть бриф'
    : assign
      ? 'Нашла утечку!'
      : phase === 'sent'
        ? 'Меню в эфире!'
        : phase === 'order'
          ? 'Пришёл заказ'
          : working
            ? 'Работаю…'
            : 'Жду задание'
  return (
    <div className={'stage view' + id}>
      <div className="project">
        <button onClick={brief}>
          <small>{label}</small>
          <strong>
            {missions[s.level].title} <ChevronRight size={17} />
          </strong>
        </button>
        {['alarm', 'assign'].includes(phase) && <ShieldAlert className="bad" />}
        <button aria-label="Город и оборудование" className="icon" disabled={!!working} onClick={city}>
          <Building2 size={21} />
        </button>
      </div>
      <div className={'set ' + (fallback ? 'flat' : '')}>
        <canvas key={id} ref={ref} onWebGLContextLost={() => fail(true)} />
        {(working === 'review' || phase === 'review') && (
          <div className="samples" aria-hidden="true">
            {Array.from({ length: 50 }, (_, i) => (
              <i
                key={i}
                style={{ animationDelay: i * 19 + 'ms' }}
                className={!i ? 'good' : d.gate === 'none' ? 'lost' : ''}
              />
            ))}
          </div>
        )}
        {route ? (
          <Route {...{ d, patch, show, say }} />
        ) : portrait ? (
          <button
            className="speaker"
            onClick={() => show(phase === 'alarm' ? 'diff' : phase === 'code' ? 'codex' : 'qa')}
          >
            {phase === 'code' ? 'Codex · Разработка' : 'Луми · QA'}
            <ChevronRight size={16} />
          </button>
        ) : phase === 'draft' && !working ? (
          <button className="billboard" onClick={() => show('screen')}>
            {screen}
          </button>
        ) : (
          <>
            <button className="actor dev" onClick={() => (assign ? step('code') : show('codex'))}>
              <strong>Codex</strong>
            </button>
            <button className="actor lumi" onClick={() => (assign ? step('alarm') : show('qa'))}>
              <strong>Луми</strong>
            </button>
            <button
              className="speech"
              onClick={() =>
                assign ? step('alarm') : phase === 'order' ? step('chat') : show('screen')
              }
            >
              {bubble}
            </button>
          </>
        )}
      </div>
      {children}
    </div>
  )
}
