import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  House,
  Map,
  Boxes,
  Settings2,
  Workflow,
  Play,
  Plus,
  ChevronRight,
  ChevronLeft,
  Lock,
  X,
  BookOpen,
  ArrowUpRight,
  Check,
  FlaskConical,
  Trash2,
  SlidersHorizontal,
  Sun,
  Moon,
  Upload,
  Download,
  Save,
  Lightbulb,
  RotateCcw,
} from 'lucide-react'
import { catalog, missions, simulate, price, canLink } from './engine.js'
import { KEY, block, edge, empty, load, validate, fresh, settle } from './save.js'
const Canvas = React.lazy(() => import('./Canvas.jsx'))
import Office from './Office.jsx'
import { start } from './studio.js'
import Live from './Live.jsx'
import Stage from './Stage.jsx'
import './ui.css'

const money = (n) => n.toLocaleString('ru-RU') + ' ₡'
const number = (n) => String(n + 1).padStart(2, '0')
const groups = { agent: 'Команда', service: 'Сервисы', skill: 'Skills', tool: 'Инструменты MCP' }
const sources = [
  [
    'OpenAI · Защита ключей',
    'https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety',
  ],
  [
    'AWS · Transactional outbox',
    'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html',
  ],
  ['OpenAI · Оптимизация затрат', 'https://developers.openai.com/api/docs/guides/cost-optimization/'],
  ['Git · Сравнение изменений', 'https://git-scm.com/docs/git-diff'],
  ['Stripe · События оплаты', 'https://docs.stripe.com/webhooks'],
  [
    'GitHub · Защита веток',
    'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches',
  ],
]
function Sheet({ close, children }) {
  const ref = useRef()
  useEffect(() => {
    const d = ref.current
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog ref={ref} onCancel={close} onClick={(e) => e.target === ref.current && close()}>
      <article>
        <button className="close icon" aria-label="Закрыть" onClick={close}>
          <X />
        </button>
        {children}
      </article>
    </dialog>
  )
}
function Choice({ label, options, value, change }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      {Object.entries(options).map(([v, name]) => (
        <button key={v} aria-pressed={v === value} onClick={() => change(v)}>
          {name}
        </button>
      ))}
    </fieldset>
  )
}
function Config({ node, edit, remove, connect, close }) {
  const d = node.data,
    c = catalog[d.kind]
  const list = (keys) => Object.fromEntries(keys.map((k) => [k, catalog[k].name]))
  return (
    <>
      <small>Параметры узла</small>
      <h2>{c.name}</h2>
      <p>{c.description}</p>
      {c.modes && (
        <Choice
          label="Режим работы"
          options={c.modes}
          value={d.mode || Object.keys(c.modes)[0]}
          change={(mode) => edit({ mode })}
        />
      )}
      {c.group === 'agent' && (
        <>
          <Choice
            label="Skill · инструкция"
            options={{ '': 'Без Skill', ...list(c.skills) }}
            value={d.skill || ''}
            change={(skill) => edit({ skill })}
          />
          {d.skill && <p>{catalog[d.skill].description}</p>}
          <Choice
            label="MCP · инструмент"
            options={{ '': 'Без MCP', ...list(c.tools) }}
            value={d.tool || ''}
            change={(tool) => edit({ tool, access: 'read' })}
          />
          {d.tool && (
            <>
              <p>{catalog[d.tool].description}</p>
              <Choice
                label="Права"
                value={d.access || 'read'}
                options={{ read: 'Чтение', write: 'Запись', admin: 'Админ' }}
                change={(access) => edit({ access })}
              />
            </>
          )}
        </>
      )}
      <button className="primary" onClick={close}>
        <Check />
        Готово
      </button>
      {d.kind !== 'output' && (
        <button className="row" onClick={connect}>
          <Workflow />
          Соединить с узлом
        </button>
      )}
      {c.group !== 'io' && (
        <button className="row bad" onClick={remove}>
          <Trash2 />
          Удалить узел
        </button>
      )}
    </>
  )
}
function Library({ add, kit = [] }) {
  const [category, choose] = useState('agent')
  const [all, setAll] = useState(!kit.length)
  return (
    <>
      <small>Библиотека</small>
      <h2>{add ? 'Добавить узел' : 'Технологии'}</h2>
      {add && kit.length > 0 && (
        <Choice
          label="Показывать"
          options={{ kit: 'Для задачи', all: 'Все' }}
          value={all ? 'all' : 'kit'}
          change={(v) => setAll(v === 'all')}
        />
      )}
      {!add && (
        <p>
          Агент выполняет задачу. Skill описывает порядок действий. Подключение MCP открывает
          инструменты в пределах выданных прав. Все цены в ₡ условные.
        </p>
      )}
      {!add && (
        <div className="categories">
          {Object.entries(groups).map(([k, name]) => (
            <button key={k} aria-pressed={category === k} onClick={() => choose(k)}>
              {name}
            </button>
          ))}
        </div>
      )}
      {Object.entries(groups).map(([id, title]) => {
        if (!add && id !== category) return null
        if (add && ['skill', 'tool'].includes(id)) return null
        const Tag = add ? 'button' : 'div'
        return (
          <section key={id}>
            <h3>{title}</h3>
            {Object.entries(catalog)
              .filter(([k, c]) => c.group === id && (all || kit.includes(k)))
              .map(([k, c]) => (
                <Tag className="row entry" key={k} onClick={add ? () => add(k) : undefined}>
                  <span>
                    <b>{c.name}</b>
                    <p>{c.description}</p>
                  </span>
                  <strong>{money(c.cost)}</strong>
                  {add && <Plus size={18} />}
                </Tag>
              ))}
          </section>
        )
      })}
      {add && <p>Выбери агента на схеме, чтобы назначить Skill и MCP.</p>}
    </>
  )
}
function Lesson({ i }) {
  const m = missions[i]
  return (
    <>
      <small>
        Практикум {number(i)} · {m.topic}
      </small>
      <h2>{m.title}</h2>
      <p className="lead">{m.brief}</p>
      <h3>Как это работает</h3>
      <p>{m.lesson}</p>
      <h3>Пример</h3>
      <p>{m.demo}</p>
      <a href={sources[i][1]} target="_blank" rel="noreferrer">
        {sources[i][0]} <ArrowUpRight size={16} />
      </a>
      <p>Цены, нагрузка и время в игре условные. Для чтения источника нужна сеть.</p>
    </>
  )
}
function Report({ result: r, m, incident, first, close, hint, next }) {
  return (
    <>
      <small>Mission Control · {incident ? 'Стресс-тест' : 'Проверка'}</small>
      <h2>{r.ok ? (m ? 'Контракт принят' : 'Прогон завершён') : 'Система остановлена'}</h2>
      {incident && m && <p>{m.incident}</p>}
      {r.errors.map((e, j) => (
        <p key={j} className="bad">
          {e.message}
        </p>
      ))}
      {r.ok && m && (
        <>
          <h2 className="green">{'★'.repeat(r.stars)}</h2>
          <p>{m.why}</p>
          <b>{first ? 'Прибыль +' + money(m.reward - r.cost) + ' · +150 XP' : 'Повтор без выплаты'}</b>
        </>
      )}
      <div className="actions">
        <button className="primary" onClick={r.ok && m ? next : close}>
          {r.ok && m ? 'В кампанию' : 'К схеме'}
          <ChevronRight />
        </button>
        {!r.ok && m && (
          <button className="icon" aria-label="Подсказка" onClick={hint}>
            <Lightbulb />
          </button>
        )}
      </div>
      <h3>Телеметрия</h3>
      <div className="metrics">
        {[
          ['Затраты', money(r.cost)],
          ['Время', r.time + ' с'],
          ['Токены', r.tokens],
          ['Сервер', r.load + '%'],
          ['Качество', r.quality],
          ['Защита', r.security],
          ['Надёжность', r.reliability],
          ['Масштаб', r.scale],
        ].map(([k, v]) => (
          <div key={k}>
            {k}
            <b>{v}</b>
          </div>
        ))}
      </div>
      <h3>Журнал операций</h3>
      {r.steps.map((s, i) => (
        <p key={i}>
          {number(i)} · {s.message}
        </p>
      ))}
    </>
  )
}
let blocked = false,
  initial
try {
  const existing = load(localStorage)
  const raw = localStorage.getItem(KEY)
  if (
    raw &&
    existing.live &&
    !('secret' in JSON.parse(raw).live) &&
    !localStorage.getItem(KEY + '-studio05')
  ) {
    localStorage.setItem(KEY + '-studio05', raw)
  }
  initial = existing
} catch {
  blocked = true
  initial = fresh()
}
function hasBackup() {
  try {
    return !!localStorage.getItem(KEY + '-backup')
  } catch {
    return false
  }
}
function App() {
  const [s, set] = useState(initial),
    [page, go] = useState('home'),
    [sheet, show] = useState(null)
  const [district, visit] = useState(false)
  const [id, select] = useState(),
    [from, source] = useState(),
    [run, setRun] = useState(null),
    [help, setHelp] = useState(0)
  const [warning, warn] = useState(
    blocked
      ? 'Сохранение недоступно. Запись отключена, исходные данные сохранены. Импортируй копию в профиле.'
      : '',
  )
  useEffect(() => visit(false), [page, s.level])
  const lab = page === 'lab',
    editor = lab || page === 'build',
    i = s.level,
    k = lab ? 'lab' : i,
    m = missions[i]
  const graph = s.boards[k] || empty(),
    node = graph.nodes.find((n) => n.id === id),
    incident = !!s.incidents[k]
  const patch = (diff) => set((prev) => ({ ...prev, ...diff }))
  const close = () => show(null)
  function change(g) {
    if (g.edges.length > 500) {
      alert('На схеме уже 500 связей.')
      return
    }
    patch({ boards: { ...s.boards, [k]: g } })
    setRun(null)
  }
  function open(j) {
    patch({ level: j })
    go('build')
    close()
    setRun(null)
    setHelp(0)
  }
  function addMenu(src) {
    source(src)
    show('add')
  }
  function add(kind) {
    if (graph.nodes.length >= 100) {
      alert('На одной схеме помещается до 100 узлов.')
      return
    }
    const parent = graph.nodes.find((n) => n.id === from)
    let x = parent?.position.x || 0,
      y = (parent?.position.y || 0) + 120
    const other = graph.nodes.filter((n) => n.data.kind !== 'output')
    const overlap = () =>
      other.some((n) => Math.abs(n.position.x - x) < 166 && Math.abs(n.position.y - y) < 100)
    while (overlap()) {
      if (parent) x += 196
      else y += 120
    }
    const n = block(crypto.randomUUID().replaceAll('-', ''), kind, y, x)
    const nodes = graph.nodes.map((v) =>
      v.data.kind === 'output' && Math.abs(v.position.x - x) < 166 && v.position.y <= y + 90
        ? { ...v, position: { x: v.position.x, y: y + 120 } }
        : v,
    )
    const g = { nodes: [...nodes, n], edges: graph.edges }
    if (parent && canLink(g, from, n.id)) g.edges = [...g.edges, edge(from, n.id)]
    change(g)
    select(n.id)
    show(catalog[kind].group === 'agent' || catalog[kind].modes ? 'config' : null)
  }
  useEffect(() => {
    if (blocked) return
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      warn('Не удалось записать прогресс. Экспортируй копию в профиле.')
    }
  }, [s])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])
  useEffect(() => {
    document.documentElement.dataset.theme = s.theme
    document.querySelector('meta[name=theme-color]').content =
      s.theme === 'dark' ? '#0e1014' : '#f4f6f7'
  }, [s.theme])
  function launch() {
    const base = simulate(graph, lab ? -1 : i, incident, s.boost)
    const stress = !lab && (incident || base.ok)
    const result = stress && !incident ? simulate(graph, i, true, s.boost) : base
    patch({
      attempts: { ...s.attempts, [k]: (s.attempts[k] || 0) + 1 },
      incidents: { ...s.incidents, [k]: lab ? incident : stress },
    })
    setRun({ result, step: 0, busy: true, first: !s.completed[i] })
  }
  useEffect(() => {
    if (!run?.busy) return
    const t = setTimeout(() => {
      if (run.step + 1 < run.result.steps.length) setRun({ ...run, step: run.step + 1 })
      else {
        if (!lab) set((prev) => settle(prev, i, run.result))
        setRun({ ...run, busy: false })
        show('report')
        navigator.vibrate?.(18)
      }
    }, 420)
    return () => clearTimeout(t)
  }, [run])
  function backup() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }))
    a.download = 'academy-v3.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  async function restore(file) {
    if (!file) return
    try {
      if (file.size > 3000000) throw Error()
      const data = validate(JSON.parse(await file.text()))
      if (
        !confirm(
          'Заменить прогресс сохранением с ' +
            data.xp +
            ' XP? Текущая версия останется в резервной копии.',
        )
      )
        return
      localStorage.setItem(KEY + '-backup', localStorage.getItem(KEY) || JSON.stringify(s))
      localStorage.setItem(KEY, JSON.stringify(data))
      blocked = false
      warn('')
      set(data)
      setRun(null)
      go('home')
    } catch {
      alert('Импорт не выполнен. Проверь файл сохранения и свободное место.')
    }
  }
  const busy = run?.busy,
    step = run?.result.steps[run.step]
  const current = () => open(i)
  const title = lab ? 'Песочница' : m.title
  const toggle = () => {
    setRun(null)
    patch({ incidents: { ...s.incidents, [k]: !incident } })
  }
  const home = () => {
    go('home')
    setRun(null)
  }
  return (
    <main className={editor ? 'editor' : page === 'home' ? 'cityhome' : ''}>
      {warning && (
        <p role="alert" className="bad">
          {warning}
        </p>
      )}
      {!editor && (
        <header>
          <div className="brand">
            <svg viewBox="0 0 42 36" width="32" fill="currentColor">
              <path d="M0 34 17 2h7L7 34zm12 0L26 7l15 27h-8l-7-13-6 13z" />
            </svg>
            AI Academy
          </div>
          <button
            className="level"
            style={{ '--progress': (s.xp % 150) / 1.5 + '%' }}
            onClick={() => go('profile')}
          >
            Ур. {1 + Math.floor(s.xp / 150)} <span>{s.xp} XP</span>
          </button>
          <b className="funds">{money(s.cash)}</b>
        </header>
      )}
      {page === 'home' && i === 0 && (
        <Live
          s={s}
          set={set}
          go={go}
          brief={() => show('brief')}
          openGraph={current}
          lab={() => {
            go('lab')
            setRun(null)
          }}
        />
      )}
      {page === 'home' && i !== 0 && (
        <>
          {district ? (
            <Office
              other
              s={s}
              set={set}
              d={s.live?.phase === 'sent' ? s.live : { ...start, phase: 'chat' }}
              brief={() => show('brief')}
              openGraph={current}
              lab={() => {
                visit(false)
                patch({ level: 0 })
              }}
              fallback={<p>Для прогулки нужен WebGL 2.</p>}
            />
          ) : (
            <Stage
              s={s}
              d={start}
              brief={() => show('brief')}
              city={() => visit(true)}
              show={(name) => (name === 'codex' ? current() : show('brief'))}
              step={() => show('brief')}
            >
              <div className="worktray">
                <div className="between">
                  <small>
                    Контракт {number(i)} / {String(missions.length).padStart(2, '0')}
                  </small>
                  <b className="green">{s.completed[i] ? 'Повтор' : '+' + money(m.reward)}</b>
                </div>
                <h2>{m.topic}</h2>
                <p>{m.brief}</p>
                <button className="primary" onClick={() => (s.boards[i] ? current() : show('brief'))}>
                  {s.boards[i] ? 'Продолжить сборку' : 'Открыть контракт'} <ChevronRight />
                </button>
                <div className="livefoot">
                  <button onClick={() => patch({ level: 0 })}>Burger Lab</button>
                  <button
                    onClick={() => {
                      go('lab')
                      setRun(null)
                    }}
                  >
                    <FlaskConical size={16} />
                    Песочница
                  </button>
                </div>
              </div>
            </Stage>
          )}
          {district && (
            <button className="row" onClick={() => visit(false)}>
              Вернуться в студию
            </button>
          )}
        </>
      )}
      {page === 'map' && (
        <>
          <small>
            Сезон 01 · {s.completed.length} из {missions.length}
          </small>
          <h1>Путь инженера</h1>
          <div className="journey">
            {missions.map((a, j) => (
              <i key={a.title} className={j < s.completed.length ? 'earned' : ''} />
            ))}
          </div>
          <div className="trail">
            <svg
              aria-hidden="true"
              className="terrain"
              viewBox="0 0 360 504"
              preserveAspectRatio="none"
            >
              {Array.from({ length: 28 }, (_, j) => (
                <path key={j} d={`M${-230 + j * 18} 0 q160 98 22 198 t12 180 T${-230 + j * 18} 510`} />
              ))}
            </svg>
            <svg className="route" width="100" height="504" aria-hidden="true">
              <path d="M26 42 C26 84 68 84 68 126 S26 168 26 210 S68 252 68 294 S26 336 26 378 S68 420 68 462" />
            </svg>
            {missions.map((a, j) => (
              <button
                className={'row ' + (j === i ? 'here' : '')}
                key={a.title}
                disabled={j > s.completed.length}
                onClick={() => {
                  patch({ level: j })
                  show('brief')
                }}
              >
                <strong>{j > s.completed.length ? <Lock size={19} /> : number(j)}</strong>
                <span>
                  <b>{a.title}</b>
                  <p>{a.topic}</p>
                </span>
                {s.completed[j] ? (
                  <span className="green">{'★'.repeat(s.completed[j].stars)}</span>
                ) : (
                  <ChevronRight />
                )}
              </button>
            ))}
          </div>
        </>
      )}
      {page === 'tech' && <Library />}
      {page === 'profile' && (
        <>
          <small>Профиль</small>
          <h1>Моя студия</h1>
          <div className="metrics">
            {[
              ['Капитал', money(s.cash)],
              ['Репутация', s.rep],
              ['Контракты', s.completed.length],
              ['Звёзды', s.completed.reduce((a, b) => a + b.stars, 0)],
            ].map(([l, v]) => (
              <div key={l}>
                {l}
                <b>{v}</b>
              </div>
            ))}
          </div>
          <h3>Практика в симуляторе</h3>
          {s.completed.length === 0 && <p>Здесь появятся навыки из принятых заказов.</p>}
          {s.completed.map(({ level }) => (
            <details key={level}>
              <summary>{missions[level].topic}</summary>
              <p>{missions[level].why}</p>
            </details>
          ))}
          <p>XP и звёзды отражают опыт в игре. Практика вне игры оценивается отдельно.</p>
          <button
            className="row"
            onClick={() => patch({ theme: s.theme === 'dark' ? 'light' : 'dark' })}
          >
            {s.theme === 'dark' ? <Sun /> : <Moon />}Включить{' '}
            {s.theme === 'dark' ? 'светлую' : 'тёмную'} тему
          </button>
          <button className="row" onClick={backup}>
            <Download />
            Экспорт прогресса
          </button>
          <label className="row">
            <Upload />
            Импорт из файла
            <input
              type="file"
              hidden
              accept=".json,application/json"
              onChange={(e) => {
                restore(e.target.files[0])
                e.target.value = ''
              }}
            />
          </label>
          {hasBackup() && (
            <button
              className="row"
              onClick={() => restore(new Blob([localStorage.getItem(KEY + '-backup')]))}
            >
              <RotateCcw />
              Восстановить до импорта
            </button>
          )}
          <button
            className="row"
            onClick={() => {
              patch({ level: 0 })
              go('home')
            }}
          >
            Живая студия · Burger Lab
            <ChevronRight />
          </button>
          <h3>Академия</h3>
          {missions.map((a, j) => (
            <button
              key={j}
              className="row"
              disabled={j > s.completed.length}
              onClick={() => {
                patch({ level: j })
                show('brief')
              }}
            >
              <BookOpen />
              {a.topic}
            </button>
          ))}
          <p>
            Studio 0.6 · Локальная симуляция · ₡ — игровые кредиты. <a href="./NOTICE.txt">Лицензии</a>
          </p>
        </>
      )}
      {!editor && (
        <nav>
          {[
            ['home', House, 'Студия'],
            ['map', Map, 'Кампания'],
            ['build', Workflow, 'Схема'],
            ['tech', Boxes, 'Каталог'],
            ['profile', Settings2, 'Профиль'],
          ].map(([v, Icon, label]) => (
            <button
              key={v}
              className={page === v ? 'on' : ''}
              onClick={() => (v === 'build' ? current() : go(v))}
            >
              <Icon size={22} />
              {label}
            </button>
          ))}
        </nav>
      )}
      {editor && (
        <>
          <header>
            <button className="icon" disabled={busy} onClick={home} aria-label="В студию">
              <ChevronLeft />
            </button>
            <button className="title" disabled={busy} onClick={() => show('brief')}>
              <small>{lab ? 'Свободный режим' : 'Контракт ' + number(i)}</small>
              <b>{title}</b>
            </button>
            <button className="icon" disabled={busy} aria-label="Условия" onClick={() => show('brief')}>
              <BookOpen />
            </button>
            <button
              className="icon"
              disabled={busy}
              aria-label="Схемы"
              onClick={() => show('templates')}
            >
              <SlidersHorizontal />
            </button>
          </header>
          <button
            className={'status ' + (incident ? 'bad' : '')}
            disabled={busy}
            onClick={() => (lab ? toggle() : show('brief'))}
          >
            <span>{incident ? 'Инцидент' : lab ? 'Вызвать сбой' : m.topic}</span>
            <b className={!lab && price(graph) > m.budget ? 'bad' : ''}>
              {money(price(graph))}
              {!lab && ' / ' + m.budget}
            </b>
          </button>
          <div className="workspace">
            <React.Suspense fallback={<p>Загрузка схемы…</p>}>
              <Canvas
                key={k}
                graph={graph}
                onChange={change}
                onSelect={(v) => {
                  select(v)
                  show('config')
                }}
                onAdd={addMenu}
                errors={busy ? [] : run?.result.errors}
                activeId={busy ? step?.id : null}
                running={!!busy}
              />
            </React.Suspense>
          </div>
          <footer>
            {busy ? (
              <div role="status">
                <small>
                  Mission Control · {run.step + 1}/{Math.max(1, run.result.steps.length)}
                </small>
                {step && (
                  <div className="liveStats">
                    {step.tokens} ток. · {step.load}% CPU · {step.time} с · {money(step.cost)}
                  </div>
                )}
                <p>{step?.message || 'Проверка связей…'}</p>
              </div>
            ) : (
              <>
                <button className="note" onClick={() => show(run ? 'report' : 'brief')}>
                  {run
                    ? run.result.ok
                      ? 'Открыть отчёт'
                      : run.result.errors[0]?.message
                    : graph.nodes.length === 2
                      ? 'Нажми + у входа, чтобы начать цепочку'
                      : 'Коснись стрелки снизу, затем получателя'}
                </button>
                <div className="actions">
                  <button className="icon" aria-label="Подсказка" onClick={() => show('hint')}>
                    <Lightbulb />
                  </button>
                  <button className="primary" onClick={launch}>
                    <Play size={19} fill="currentColor" />
                    Запустить
                  </button>
                </div>
              </>
            )}
          </footer>
        </>
      )}
      {sheet && (
        <Sheet key={sheet} close={close}>
          {sheet === 'brief' && (
            <>
              {lab ? (
                <>
                  <h2>Песочница</h2>
                  <p>
                    Построй путь от входа к результату. Нажми «Вызвать сбой» для повтора пакета после
                    потери подтверждения. Расходы виртуальные, награды отключены.
                  </p>
                </>
              ) : (
                <>
                  {i === 0 && !editor && (
                    <button
                      className="row"
                      onClick={() => {
                        go('home')
                        close()
                      }}
                    >
                      В живую студию
                      <ChevronRight />
                    </button>
                  )}
                  <Lesson i={i} />
                </>
              )}
              {incident && !lab && <p className="bad">{m.incident}</p>}
              <p>
                Пробные запуски бесплатны. Смета включает сборку и операции. Оплата и расходы
                учитываются при первой приёмке.
              </p>
              <h3>Управление</h3>
              <p>
                Добавляй блоки плюсом у узла. Коснись блока для настройки. Чтобы провести связь, нажми
                нижний порт и затем получателя. Коснись линии для удаления. Масштаб меняется двумя
                пальцами.
              </p>
              <button className="primary" onClick={editor ? close : current}>
                {editor ? 'К схеме' : 'Собрать систему'}
                <Workflow />
              </button>
            </>
          )}
          {sheet === 'add' && <Library add={add} kit={lab ? [] : m.kit} />}
          {sheet === 'config' && node && (
            <Config
              node={node}
              close={close}
              edit={(diff) =>
                change({
                  ...graph,
                  nodes: graph.nodes.map((n) =>
                    n.id === id ? { ...n, data: { ...n.data, ...diff } } : n,
                  ),
                })
              }
              remove={() => {
                change({
                  nodes: graph.nodes.filter((n) => n.id !== id),
                  edges: graph.edges.filter((e) => e.source !== id && e.target !== id),
                })
                close()
              }}
              connect={() => show('link')}
            />
          )}
          {sheet === 'link' && (
            <>
              <h2>Передать данные</h2>
              {graph.nodes
                .filter((n) => canLink(graph, id, n.id))
                .map((n) => (
                  <button
                    className="row"
                    key={n.id}
                    onClick={() => {
                      change({ ...graph, edges: [...graph.edges, edge(id, n.id)] })
                      close()
                    }}
                  >
                    {catalog[n.data.kind].name}
                    <ChevronRight />
                  </button>
                ))}
              <button className="row" onClick={() => addMenu(id)}>
                <Plus />
                Новый узел
              </button>
            </>
          )}
          {sheet === 'hint' && (
            <>
              <small>Инженерная подсказка</small>
              <h2>{title}</h2>
              {lab ? (
                <p>
                  Проверь, что у всех узлов есть путь к результату. Сравни чтение и полный доступ для
                  одного инструмента.
                </p>
              ) : (
                <>
                  {m.hints.slice(0, help + 1).map((h) => (
                    <p key={h}>{h}</p>
                  ))}
                  {help < 2 && (
                    <button className="row" onClick={() => setHelp(help + 1)}>
                      {help ? 'Показать пример решения' : 'Подробнее'}
                      <ChevronRight />
                    </button>
                  )}
                </>
              )}
              <button className="primary" onClick={close}>
                Попробовать
              </button>
            </>
          )}
          {sheet === 'report' && run && (
            <Report
              result={run.result}
              m={lab ? null : m}
              incident={incident}
              first={run.first}
              close={close}
              hint={() => show('hint')}
              next={() => {
                close()
                if (i + 1 < missions.length) patch({ level: i + 1 })
                go('map')
              }}
            />
          )}
          {sheet === 'templates' && (
            <>
              <small>Локально на устройстве</small>
              <h2>Мои схемы</h2>
              <button
                className="row"
                disabled={s.templates.length >= 20}
                onClick={() => {
                  const name = prompt('Название схемы', title)
                  if (name?.trim())
                    patch({ templates: [...s.templates, { name: name.trim().slice(0, 60), graph }] })
                }}
              >
                <Save />
                Сохранить шаблон
              </button>
              {s.templates.map((t, j) => (
                <div className="between" key={j}>
                  <button
                    className="row"
                    onClick={() => {
                      if (confirm('Заменить текущую схему?')) {
                        change(t.graph)
                        close()
                      }
                    }}
                  >
                    {t.name}
                  </button>
                  <button
                    className="icon"
                    aria-label="Удалить шаблон"
                    onClick={() => {
                      if (confirm('Удалить шаблон?'))
                        patch({ templates: s.templates.filter((_, idx) => idx !== j) })
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
              <button
                className="row bad"
                onClick={() => {
                  if (confirm('Очистить текущую схему?')) {
                    change(empty())
                    close()
                  }
                }}
              >
                <RotateCcw />
                Начать заново
              </button>
            </>
          )}
        </Sheet>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const controlled = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener(
    'controllerchange',
    () => {
      if (controlled) location.reload()
    },
    { once: true },
  )
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then((r) =>
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) r.update()
      }),
    )
    .catch(console.error)
}
