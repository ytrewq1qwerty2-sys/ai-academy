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
  ClipboardCheck,
} from 'lucide-react'
import { design, inspect, start } from './studio.js'
import { settle } from './save.js'
import { missions } from './engine.js'
import './live.css'
import Stage, { Slide } from './Stage.jsx'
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
          {!d.server && <KeyRound className="keybad" />}
        </div>
        <span className="wireLive">{d.gate === 'none' ? <ArrowRight /> : <ShieldCheck />}</span>
        <div>
          <Cloud />
          <span>Сервер</span>
          {d.server && <KeyRound className="keyok" />}
        </div>
        <b>
          {d.phase === 'code'
            ? d.server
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
  const [city, visit] = useState(false)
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
    navigator.vibrate?.(10)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (!working) return
    window.scrollTo(0, 0)
    const timer = setTimeout(
      () => {
        step(working === 'code' ? 'assign' : working, working === 'review' ? { tested: true } : {})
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
    if (!d.files) return say('Нет доступа к проекту. Подключи File MCP.')
    if (d.access !== 'write')
      return say(
        d.access === 'read'
          ? 'Codex видит проект, но не может записать изменения.'
          : 'Админ может менять чужие права. Для правки файлов хватит записи.',
      )
    if (!d.secure)
      return say(
        'Codex получил доступ к файлам, но в плане нет процедуры работы с секретом. Установи Skill.',
      )
    step(d.secret === 'new' ? 'handoff' : 'route', { tested: false })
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
      live: { ...d, phase: 'sent', paid: !s.completed.length },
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
  const order = d.phase === 'order',
    assign = d.phase === 'assign',
    alarm = d.phase === 'alarm',
    route = d.phase === 'route'
  const connected = d.server && d.vault && d.secret === 'new'
  const reward = missions[0].reward - test.cost
  const rotate = () => {
    if (d.secret === 'exposed') patch({ secret: 'revoked' })
    else if (!d.server || !d.vault) say('Новый ключ снова станет виден. Подготовь серверное хранилище.')
    else patch({ secret: 'new' })
  }
  const note = !art.burger
    ? 'Что именно нужно показать на фото?'
    : !art.right
      ? 'Фото перекрывает надпись. Укажи, с какой стороны поставить бургер.'
      : art.price !== '490'
        ? 'На экране нужна цена 490 ₽. Уточни её в задании.'
        : 'Фото справа, цена читается. Подключим генератор к сайту?'
  return (
    <section className={'live live-' + d.phase}>
      {city ? (
        <Office
          s={s}
          set={set}
          d={{ ...d, phase: sent ? 'sent' : 'chat' }}
          other
          brief={() => visit(false)}
          lab={() => visit(false)}
          openGraph={openGraph}
          fallback={
            <button className="under" onClick={() => visit(false)}>
              Город требует WebGL 2 · Вернуться
            </button>
          }
        />
      ) : (
        <Stage
          {...{ s, d, working, brief, show, step, patch, say }}
          city={() => visit(true)}
          screen={<Screen d={d} working={working} />}
        >
          <div className="worktray" key={working || d.phase}>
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
                  {order && (
                    <>
                      <small>Маша · владелица бургерной</small>
                      <h2>Меню к открытию</h2>
                      <p>
                        Нужен баннер для экрана и сайт, который создаёт фото блюд. Бюджет —{' '}
                        {missions[0].budget} ₡.
                      </p>
                      <button className="primary" onClick={() => step('chat')}>
                        Взять заказ{' '}
                        <span>
                          {s.completed.length ? 'Без выплаты' : '+' + missions[0].reward + ' ₡'}
                        </span>
                      </button>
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
                    </>
                  )}
                  {assign && (
                    <>
                      <small className="bad">Луми · выпуск остановлен</small>
                      <h2>Ключ API виден в браузере</h2>
                      <p>Коснись Луми для разбора или назначь Codex на исправление.</p>
                      <button className="primary" onClick={() => step('alarm')}>
                        Посмотреть отчёт <ArrowRight />
                      </button>
                    </>
                  )}
                  {alarm && (
                    <>
                      <small>Луми · проверка сайта</small>
                      <h2>«Открыла меню и увидела наш ключ в запросе. Его можно скопировать».</h2>
                      <button className="diff" onClick={() => show('diff')}>
                        <CodeXml />
                        Показать источник
                      </button>
                      <Slide onPass={() => step('code')} />
                    </>
                  )}
                  {route && (
                    <>
                      <small className={connected ? 'green' : 'bad'}>
                        {connected
                          ? 'Ключ заменён'
                          : d.secret === 'revoked'
                            ? 'Ключ отозван · API недоступен'
                            : 'Старый ключ действует'}
                      </small>
                      <h2>
                        {!d.server
                          ? 'Вызов идёт из браузера'
                          : !d.vault
                            ? 'Вызов на сервере'
                            : connected
                              ? 'Новый ключ в хранилище'
                              : 'Хранилище подключено'}
                      </h2>
                      <p>
                        {!d.server
                          ? 'Перетащи ключ на Backend или коснись сервера.'
                          : !d.vault
                            ? 'Ключ ещё в коде. Подключи хранилище секретов вне репозитория.'
                            : d.secret === 'exposed'
                              ? 'Скопированный ключ ещё работает. Отключи его у провайдера.'
                              : connected
                                ? 'Браузер получает только результат. Проверь, кто может запускать генерацию.'
                                : 'Выпусти замену прямо в серверное хранилище.'}
                      </p>
                      {alertMsg && <p className="bad">{alertMsg}</p>}
                      {d.server && !d.vault && (
                        <button className="primary" onClick={() => patch({ vault: true })}>
                          Подключить хранилище <ShieldCheck />
                        </button>
                      )}
                      {connected ? (
                        <button className="primary" onClick={() => step('handoff')}>
                          Передать Луми <ArrowRight />
                        </button>
                      ) : (
                        <button className={d.vault ? 'primary' : 'under'} onClick={rotate}>
                          {d.secret === 'exposed' ? 'Отозвать старый ключ' : 'Выпустить новый ключ'}
                        </button>
                      )}
                      <button className="under" onClick={() => step('code')}>
                        К настройкам Codex
                      </button>
                    </>
                  )}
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
                        <button
                          className="skill"
                          aria-pressed={d.files}
                          onClick={() => patch({ files: !d.files })}
                        >
                          <CodeXml />
                          <span>
                            File MCP<em>{d.files ? 'Файлы Burger Lab' : 'Подключить проект'}</em>
                          </span>
                          <i>{d.files && <Check size={16} />}</i>
                        </button>
                        {d.files && (
                          <>
                            {' '}
                            <label>Доступ к проекту</label>
                            <Toggle
                              value={d.access}
                              items={{ read: 'Чтение', write: 'Запись', admin: 'Админ' }}
                              change={(access) => patch({ access })}
                            />
                          </>
                        )}
                        <button
                          className="skill"
                          aria-pressed={d.secure}
                          onClick={() => patch({ secure: !d.secure })}
                        >
                          <ShieldCheck />
                          <span>
                            Skill · Secure API<em>Инструкция по работе с ключами</em>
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
                        Изменения Codex <span>+{1 + Number(d.server) + Number(d.gate !== 'none')}</span>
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
                          {!connected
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
                        <p>
                          Меню в эфире! Старый ключ отозван, новый остаётся на сервере. Запросы гостей
                          отсекаются до оплаты.
                        </p>
                      </div>
                      <div className="receipt">
                        <span>
                          {d.paid ? 'Начислено' : 'Повтор без выплаты'}{' '}
                          <b>{d.paid ? '+' + reward + ' ₡ · +150 XP' : '0 ₡'}</b>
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
                          patch({ ...start, paid: false })
                        }}
                      >
                        Повторить без выплаты
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </Stage>
      )}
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
                {d.server ? 'server/menu.js' : 'public/menu.js'}
                {'\n'}
                {d.gate === 'none'
                  ? ''
                  : d.gate === 'session'
                    ? '+ requireSession()\n'
                    : '+ validateSession()\n'}
                {d.secret === 'revoked'
                  ? '- ключ отозван'
                  : d.vault
                    ? '+ key = secrets.read()'
                    : '+ key = "DEMO_KEY"'}
                {'\n+ generate(dish, key)'}
              </pre>
              <p>
                {d.server
                  ? d.vault
                    ? 'Секрет вынесен из кода.'
                    : 'Секрет ещё в коде сервера.'
                  : 'Содержимое public доступно посетителю.'}{' '}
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
                {d.files
                  ? 'File MCP · ' +
                    { read: 'чтение', write: 'запись', admin: 'администратор' }[d.access]
                  : 'Файлы недоступны'}{' '}
                · {d.secure ? 'Secure API установлен' : 'Нет Skill'}
              </p>
              <p>
                Превращает задание в изменения проекта. Skill задаёт порядок работы. Для записи файлов
                агенту отдельно нужен инструмент с правами.
              </p>
            </>
          ) : (
            <>
              <h2>Луми · субагент</h2>
              <p>Browser MCP · {{ none: 'нет доступа', read: 'чтение', write: 'запись' }[d.qa]}</p>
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
