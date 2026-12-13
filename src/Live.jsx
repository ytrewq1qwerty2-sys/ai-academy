import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowUp,
  ArrowRight,
  Check,
  FlaskConical,
  ImagePlus,
  KeyRound,
  Cloud,
  Monitor,
  ScanLine,
  ShieldCheck,
  X,
  Workflow,
  CodeXml,
  ChevronRight,
  ClipboardCheck,
} from 'lucide-react'
import { design, inspect, start } from './studio.js'
import { settle } from './save.js'
import { missions } from './engine.js'
import './live.css'
import Office from './Office.jsx'

function Screen({ d, working, large = false }) {
  const { price, burger, right, title } = design(d.prompt)
  const { test } = inspect(d)
  const testMode = working === 'review' || (d.phase === 'review' && !working)
  if (working === 'draft' || working === 'code')
    return (
      <div className="screenwork">
        <ScanLine />
        <b>{working === 'draft' ? 'Создаю макет' : 'Собираю проект'}</b>
        <i />
      </div>
    )
  if (testMode)
    return (
      <div className={'screenwork ' + (working ? 'checking' : test.ok ? 'passed' : 'failed')}>
        <div className="dots">
          {Array.from({ length: 50 }, (_, j) => (
            <i key={j} className={j === 0 ? 'valid' : ''} style={{ animationDelay: j * 18 + 'ms' }} />
          ))}
        </div>
        <b>{working ? 'Проверяю 50 запросов' : test.processed + ' из 50 → API'}</b>
      </div>
    )
  if (d.phase === 'code' || d.phase === 'handoff')
    return (
      <div className="codeScreen">
        <div>
          <Monitor /> <span>Сайт</span>
          {!d.secure && <KeyRound className="keybad" />}
        </div>
        <span className="wireLive">{d.gate === 'none' ? <ArrowRight /> : <ShieldCheck />}</span>
        <div>
          <Cloud />
          <span>Сервер</span>
          {d.secure && <KeyRound className="keyok" />}
        </div>
        <b>
          {d.phase === 'code'
            ? d.secure
              ? 'Ключ на сервере'
              : 'Ключ виден в браузере'
            : d.gate === 'none'
              ? 'Вход без проверки'
              : d.gate === 'session'
                ? 'Проверка сессии'
                : 'Отдельный валидатор'}
        </b>
      </div>
    )
  if (d.phase === 'chat')
    return (
      <div className="emptyMenu">
        <strong>
          BURGER
          <br />
          LAB<span>.</span>
        </strong>
        <div>
          <ImagePlus size={large ? 42 : 25} />
        </div>
      </div>
    )
  return (
    <div className={'poster ' + (burger ? 'food ' : '') + (right ? 'right' : 'center')}>
      <strong>
        {title}
        <br />
        Смэш
      </strong>
      {price && <b>{price} ₽</b>}
    </div>
  )
}
function Toggle({ items, value, change }) {
  return (
    <div className="toggles">
      {Object.entries(items).map(([v, label]) => (
        <button type="button" key={v} aria-pressed={value === v} onClick={() => change(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}
function Overlay({ close, children }) {
  const ref = useRef()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <button className="close icon" aria-label="Закрыть" onClick={close}>
          <X />
        </button>
        {children}
      </article>
    </dialog>
  )
}
export default function Live({ s, set, go, brief, openGraph, lab }) {
  const d = s.live || start
  const [working, work] = useState('')
  const [detail, show] = useState('')
  const [alertMsg, say] = useState('')
  const [text, type] = useState(d.prompt)
  const input = useRef()
  const art = design(d.prompt)
  const { graph, test, ready } = inspect(d, s.boost)
  const sent = d.phase === 'sent'
  const patch = (diff) => {
    say('')
    set((prev) => ({ ...prev, live: { ...d, ...diff } }))
  }
  const step = (phase, diff = {}) => {
    patch({ phase, ...diff })
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (!working) return
    window.scrollTo(0, 0)
    const timer = setTimeout(
      () => {
        step(working, working === 'review' ? { tested: true } : {})
        work('')
        navigator.vibrate?.(12)
      },
      working === 'review' ? 1350 : 850,
    )
    return () => clearTimeout(timer)
  }, [working])
  function create(e) {
    e.preventDefault()
    if (!text.trim()) {
      input.current.focus()
      return
    }
    input.current.blur()
    patch({ prompt: text.trim(), tested: false })
    work('draft')
  }
  function prepare() {
    if (d.access !== 'write')
      return say(
        d.access === 'read'
          ? 'Codex видит проект, но не может записать изменения.'
          : 'Админ может менять чужие права. Для правки файлов хватит записи.',
      )
    step('handoff')
  }
  function delegate() {
    if (d.qa !== 'read')
      return say(
        d.qa === 'none'
          ? 'Субагенту нужен доступ к тестовой странице.'
          : 'Проверяющий сможет изменить сам тест. Оставь только чтение.',
      )
    window.scrollTo(0, 0)
    work('review')
  }
  function deliver() {
    if (!ready || !d.tested || d.phase !== 'review') return
    set((prev) => ({
      ...settle(prev, 0, test),
      live: { ...d, phase: 'sent' },
      boards: prev.boards[0] ? prev.boards : { ...prev.boards, 0: graph },
    }))
    navigator.vibrate?.([20, 40, 25])
    window.scrollTo(0, 0)
  }
  const chat = d.phase === 'chat',
    draft = d.phase === 'draft',
    code = d.phase === 'code',
    handoff = d.phase === 'handoff',
    review = d.phase === 'review'
  const robot = working === 'review' || review || handoff ? 'qa' : 'codex'
  const note = !art.burger
    ? 'Что именно нужно показать на фото?'
    : !art.right
      ? 'Фото перекрывает надпись. Укажи, с какой стороны поставить бургер.'
      : art.price !== '490'
        ? 'На экране нужна цена 490 ₽. Уточни её в задании.'
        : 'Фото справа, цена читается. Подключим генератор к сайту?'
  return (
    <section className={'live live-' + d.phase}>
      <Office
        s={s}
        set={set}
        d={d}
        working={working}
        passed={test.ok}
        show={show}
        brief={brief}
        lab={lab}
        openGraph={openGraph}
        fallback={
          <>
            <div className="liveheading">
              <button onClick={brief}>
                Burger Lab <ChevronRight size={17} />
              </button>
              <span>{s.cash.toLocaleString('ru-RU')} ₡</span>
            </div>
            <div className="room">
              <button
                className="billboard"
                aria-label="Увеличить экран"
                onClick={() => show(code || handoff ? 'diff' : 'screen')}
              >
                <Screen d={d} working={working} />
              </button>
              {['codex', 'qa'].map((name) => (
                <button
                  key={name}
                  className={'robot ' + name + (robot === name && !chat && !sent ? ' speaking' : '')}
                  onClick={() => show(name)}
                >
                  <span>{name === 'codex' ? 'Codex' : 'Луми · QA'}</span>
                </button>
              ))}
              {working === 'review' && (
                <div className="relay">
                  <ClipboardCheck size={18} />
                </div>
              )}
            </div>
          </>
        }
      >
        <div className="worktray" key={working || d.phase}>
          <div className="chapters">
            {['Промпт', 'Разработка', 'Проверка', 'Сдача'].map((label, j) => {
              const current = sent ? 3 : review || handoff ? 2 : code ? 1 : 0
              return (
                <span className={j <= current ? 'lit' : ''} key={label}>
                  {label}
                </span>
              )
            })}
          </div>
          <div className="interaction" aria-live="polite">
            {working ? (
              <div className="voice">
                <small>
                  {working === 'review'
                    ? 'Луми · субагент'
                    : working === 'draft'
                      ? 'ChatGPT · макет'
                      : 'Codex · агент'}
                </small>
                <p>
                  {working === 'review'
                    ? 'Пробую один заказ и 49 запросов без входа…'
                    : working === 'draft'
                      ? 'Собираю меню по твоему заданию…'
                      : 'Подключаю генератор к сайту…'}
                </p>
              </div>
            ) : (
              <>
                {chat && (
                  <>
                    <div className="voice">
                      <small>Маша · владелица Burger Lab</small>
                      <p>Нужен баннер! Справа двойной смэш, слева цена 490 ₽.</p>
                    </div>
                    <form onSubmit={create} className="composer">
                      <label htmlFor="prompt">
                        ChatGPT <span>· симуляция</span>
                      </label>
                      <div>
                        <textarea
                          id="prompt"
                          ref={input}
                          rows="2"
                          maxLength="240"
                          placeholder="Напиши задание для макета…"
                          value={text}
                          onChange={(e) => type(e.target.value)}
                        />
                        <button type="submit" disabled={!text.trim()} aria-label="Отправить задание">
                          <ArrowUp />
                        </button>
                      </div>
                    </form>
                    <div className="phrases">
                      {['Двойной смэш', 'Фото справа', 'Цена 490 ₽'].map((v) => (
                        <button
                          key={v}
                          disabled={text.includes(v)}
                          onClick={() =>
                            type((text.trim() + (text.trim() ? '. ' : '') + v).slice(0, 240))
                          }
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {draft && (
                  <>
                    <div className="voice">
                      <small>ChatGPT · макет готов</small>
                      <p>{note}</p>
                    </div>
                    <button
                      className="primary"
                      onClick={() => (art.ready ? work('code') : step('chat'))}
                    >
                      {art.ready ? 'Передать в Codex' : 'Уточнить задание'}
                      <ArrowRight size={20} />
                    </button>
                    {art.ready && (
                      <button className="under" onClick={() => step('chat')}>
                        Изменить промпт
                      </button>
                    )}
                  </>
                )}
                {code && (
                  <>
                    <div className="voice">
                      <small>Codex · агент разработки</small>
                      <p>
                        {d.tested
                          ? 'Проверь, где ключ, и настрой доступ к API.'
                          : 'Какие права дашь мне для правки файлов?'}
                      </p>
                    </div>
                    <div className="setup">
                      <label>File MCP · права Codex</label>
                      <Toggle
                        value={d.access}
                        items={{ read: 'Чтение', write: 'Запись', admin: 'Админ' }}
                        change={(access) => patch({ access })}
                      />
                      <button
                        className="skill"
                        aria-pressed={d.secure}
                        onClick={() => patch({ secure: !d.secure })}
                      >
                        <ShieldCheck />
                        <span>
                          Skill · Secure API<em>Хранить ключ на сервере</em>
                        </span>
                        <i>{d.secure && <Check size={16} />}</i>
                      </button>
                    </div>
                    {alertMsg && <p className="bad">{alertMsg}</p>}
                    <button className="primary" onClick={prepare}>
                      Настроить доступ к API
                      <ArrowRight size={18} />
                    </button>
                    <button className="diff" onClick={() => show('diff')}>
                      <CodeXml size={18} />
                      Изменения Codex <span>+{1 + Number(d.secure) + Number(d.gate !== 'none')}</span>
                    </button>
                  </>
                )}
                {handoff && (
                  <>
                    <div className="voice">
                      <small>Луми · субагент</small>
                      <p>Проверю сайт от лица гостя и сотрудника.</p>
                    </div>
                    <div className="setup">
                      <label>Кого пускать к генератору</label>
                      <Toggle
                        value={d.gate}
                        items={{ none: 'Всех', session: 'По сессии', validator: 'Валидатор' }}
                        change={(gate) => patch({ gate })}
                      />
                      <label>Луми · Browser MCP</label>
                      <Toggle
                        value={d.qa}
                        items={{ none: 'Нет доступа', read: 'Чтение', write: 'Запись' }}
                        change={(qa) => patch({ qa })}
                      />
                    </div>
                    {alertMsg && <p className="bad">{alertMsg}</p>}
                    <button className="primary" onClick={delegate}>
                      <ClipboardCheck size={20} />
                      Поручить проверку
                    </button>
                    <button className="under" onClick={() => step('code')}>
                      К настройкам Codex
                    </button>
                  </>
                )}
                {review && (
                  <>
                    <div className="voice">
                      <small>Луми · отчёт субагента</small>
                      <p>
                        {!d.secure
                          ? 'Вижу ключ в браузере. Любой посетитель может его скопировать.'
                          : !test.ok
                            ? 'Сайт оплатил 49 чужих запросов. Кто может запускать генерацию?'
                            : 'Ключ скрыт. Один заказ выполнен, 49 чужих запросов остановлены.'}
                      </p>
                    </div>
                    <div className="receipt">
                      <span>
                        Смета{' '}
                        <b className={test.cost > missions[0].budget ? 'bad' : ''}>{test.cost} ₡</b>
                      </span>
                      <span>
                        Лимит <b>{missions[0].budget} ₡</b>
                      </span>
                      <span>
                        Вызовы <b>{test.processed}</b>
                      </span>
                    </div>
                    <button className="primary" onClick={() => (ready ? deliver() : step('code'))}>
                      {ready ? 'Отдать меню клиенту' : 'Вернуть в Codex'}
                      <ArrowRight size={19} />
                    </button>
                    <button className="under" onClick={() => show('diff')}>
                      Проверить изменения
                    </button>
                  </>
                )}
                {sent && (
                  <>
                    <div className="voice">
                      <small>Маша · заказ принят</small>
                      <p>Меню на экране! Гости видят фото, ключ остался у нас.</p>
                    </div>
                    <div className="receipt">
                      <span>
                        Прибыль проекта <b>{missions[0].reward - test.cost} ₡</b>
                      </span>
                      <span>
                        На счету <b>{s.cash} ₡</b>
                      </span>
                    </div>
                    <button
                      className="primary"
                      onClick={() => {
                        set((prev) => ({
                          ...prev,
                          level: Math.max(1, prev.completed.length > 5 ? 5 : prev.completed.length),
                        }))
                        go('map')
                      }}
                    >
                      К следующему заказу
                      <ArrowRight />
                    </button>
                    <button
                      className="under"
                      onClick={() => {
                        type('')
                        patch(start)
                      }}
                    >
                      Повторить без выплаты
                    </button>
                  </>
                )}
              </>
            )}
          </div>
          <div className="livefoot">
            <button onClick={s.boards[0] ? openGraph : brief}>
              <Workflow size={16} />
              {s.boards[0] ? 'Продолжить сборку' : 'Открыть контракт'}
            </button>
            <button onClick={lab}>
              <FlaskConical size={16} />
              Песочница
            </button>
          </div>
        </div>
      </Office>
      {detail && (
        <Overlay close={() => show('')}>
          {detail === 'screen' ? (
            <>
              <h2>Экран Point TV</h2>
              <div className="bigMenu">
                <Screen d={d} working={working} large />
              </div>
              {d.prompt && <p>{d.prompt}</p>}
              <p>
                Локальный макет реагирует на блюдо, цену и положение фото. Изображение подготовлено
                заранее.
              </p>
            </>
          ) : detail === 'diff' ? (
            <>
              <h2>Правки Codex</h2>
              <p>Предпросмотр · условный код</p>
              <pre>
                {d.secure ? 'server/menu.js' : 'public/menu.js'}
                {'\n'}
                {d.gate === 'none'
                  ? ''
                  : d.gate === 'session'
                    ? '+ requireSession()\n'
                    : '+ validateSession()\n'}
                {d.secure ? '+ key = env.API_KEY' : '+ key = "DEMO_KEY"'}
                {'\n+ generate(dish, key)'}
              </pre>
              <p>
                {d.secure ? 'Ключ остаётся на сервере.' : 'Содержимое public доступно посетителю.'}{' '}
                {d.gate === 'none'
                  ? 'Запросы принимаются от всех.'
                  : d.gate === 'session'
                    ? 'Сервер проверяет сессию перед оплатой.'
                    : 'Отдельный валидатор проверяет сессию.'}
              </p>
            </>
          ) : detail === 'codex' ? (
            <>
              <h2>Codex · агент</h2>
              <p>
                Превращает задание в изменения проекта. Skill задаёт порядок работы. Для записи файлов
                агенту отдельно нужен инструмент с правами.
              </p>
            </>
          ) : (
            <>
              <h2>Луми · субагент</h2>
              <p>
                Получает от Codex только задачу проверки и доступ к тестовому браузеру. Возвращает число
                вызовов и проверяет, не виден ли ключ. Файлы проекта ей не нужны.
              </p>
            </>
          )}
        </Overlay>
      )}
    </section>
  )
}
