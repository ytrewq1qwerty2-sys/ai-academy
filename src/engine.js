// Prices, timings, capabilities and traffic are simulation rules, not vendor rates.
const item = (group, name, cost, description) => ({ group, name, cost, description })
const agent = (name, cost, description, skills, tools, tokens, seconds) => ({
  ...item('agent', name, cost, description),
  skills,
  tools,
  tokens,
  seconds,
})
const service = (name, cost, description, modes) => ({
  ...item('service', name, cost, description),
  modes,
})

export const catalog = {
  input: item('io', 'Вход', 0, 'Здесь начинается запрос клиента.'),
  output: item('io', 'Результат', 0, 'Заказчик проверит каждую входящую ветку.'),
  dev: agent(
    'CodeMaster',
    300,
    'Разработка, API и правки в рабочей ветке.',
    ['secure', 'queue', 'route', 'review'],
    ['files', 'git', 'browser', 'logs'],
    1800,
    4,
  ),
  ai: agent(
    'ModelPilot',
    280,
    'Генерация изображений и выбор модели.',
    ['secure', 'route', 'prompt'],
    ['browser', 'logs', 'files'],
    2300,
    3,
  ),
  ops: agent(
    'OpsPilot',
    260,
    'Доставка данных и диагностика по журналам.',
    ['queue', 'secure'],
    ['logs', 'files'],
    1200,
    3,
  ),
  qa: agent(
    'BugHunter',
    180,
    'Независимая проверка изменений и регрессий.',
    ['review'],
    ['git', 'browser', 'logs'],
    900,
    2,
  ),
  design: agent(
    'Pixel',
    160,
    'Арт-директор. Улучшает описание кадра до генерации.',
    ['prompt'],
    ['browser', 'files'],
    800,
    2,
  ),
  secure: item(
    'skill',
    'Secure API',
    100,
    'Инструкция по проверке запросов и защите секретов. Доступ настраивается отдельно.',
  ),
  queue: item(
    'skill',
    'Offline Queue',
    150,
    'Процедура восстановления отправки. Сам навык не сохраняет файлы.',
  ),
  route: item(
    'skill',
    'Model Routing',
    180,
    'Как распознать сложный кадр и выбрать модель по цене и качеству.',
  ),
  review: item(
    'skill',
    'Regression Check',
    120,
    'Как проверить diff и повторно протестировать прежние функции.',
  ),
  prompt: item('skill', 'Prompt Studio', 90, 'Уточняет композицию и свет по референсу до генерации.'),
  files: item(
    'tool',
    'File MCP',
    100,
    'Чтение проекта. Для изменения кода или записи очереди нужна запись.',
  ),
  browser: item(
    'tool',
    'Browser MCP',
    120,
    'Чтение сетевых запросов тестового сайта без изменения данных.',
  ),
  logs: item('tool', 'Logs MCP', 110, 'Чтение обезличенных журналов доставки, оплаты и оценок модели.'),
  git: item('tool', 'Git MCP', 110, 'Чтение diff и истории. Запись позволяет менять рабочую ветку.'),
  cloud: service(
    'Сервер',
    200,
    'Backend хранит ключ и принимает данные. Проверка сессии стоит ещё 35, учёт ID — 40, остановка по QA — 55.',
    {
      vault: 'Серверный ключ',
      guard: 'Ключ + проверка сессии',
      dedup: 'Один эффект на ID',
      gate: 'Остановка при сбое QA',
    },
  ),
  image: service(
    'Vision API',
    250,
    'Генерация стоит 45 за кадр или 95 с детализацией. Для массовой ретуши действует тариф контракта.',
    {
      fast: 'Быстро',
      detail: 'Детализация',
    },
  ),
  validator: service(
    'Валидатор',
    95,
    'Проверяет сессию перед вызовом API. Отсекает анонимные запросы.',
  ),
  disk: service('Диск', 100, 'Локальное хранилище. Журнал за 30 позволяет возобновить отправку.', {
    files: 'Только файлы',
    outbox: 'Файлы + журнал отправки',
  }),
  buffer: service(
    'Очередь',
    220,
    'Дисковая очередь повторяет отправку. За 25 можно включить проверку ID у получателя.',
    {
      retry: 'Повтор до ответа',
      once: 'Повтор + сверка ID',
    },
  ),
  hybrid: service(
    'Шлюз моделей',
    240,
    'Сервер с двумя моделями. В авторежиме сложные кадры уходят в облако.',
    {
      local: 'Только локально',
      split: 'По сложности',
      remote: 'Всё в облаке',
    },
  ),
  local: service(
    'Своя модель',
    120,
    'Быстрая ретушь обычных кадров. Не справляется со сложным светом.',
  ),
  router: service(
    'Маршрутизатор',
    140,
    'Разделяет поток на две ветки к локальной модели и Vision API. Хранит ключ на сервере.',
  ),
  repo: service(
    'Репозиторий',
    90,
    'Подготавливает diff рабочей ветки. Можно ограничить область правки.',
    {
      full: 'Все изменения',
      scope: 'Только модуль плеера',
    },
  ),
  hook: service('Webhook', 180, 'Серверный приёмник событий оплаты. Учёт ID заказа стоит ещё 30.', {
    signed: 'Проверить подпись, заказ и статус',
    raw: 'Принять без проверки',
    once: 'Проверка + учёт ID заказа',
  }),
  approval: service(
    'Согласование',
    110,
    'Человек проверяет объём изменений или отчёт QA перед выпуском.',
  ),
}

export const missions = [
  {
    title: 'Burger Lab',
    topic: 'API · безопасность',
    budget: 1450,
    reward: 2000,
    brief:
      'Посетитель вводит название блюда на сайте Point TV. Верни фото из Vision API, не отправляя ключ в браузер.',
    lesson:
      'Считай браузер территорией пользователя. Он видит клиентский код и запросы. Сервер может добавить секрет к исходящему запросу и вернуть только изображение.',
    demo: 'В запросе сайта виден текст «бургер». В журнале провайдера есть ещё заголовок авторизации. На каком участке он появился?',
    incident:
      'Ссылку на генератор опубликовали в чате. Легальный заказ пришёл вместе с 49 анонимными запросами. Оплати только одну генерацию.',
    why: 'Ключ остался на сервере, а проверка сессии остановила чужие запросы до генерации. В реальном сервисе также нужны лимиты на пользователя и контроль расходов.',
    hints: [
      'Проследи путь запроса от сайта до первой платной операции. Где кончается доступ посетителя?',
      'Инструкция Secure API объясняет процедуру. Инженеру нужен отдельный инструмент для правки файлов или проверки запросов. Защити сервер от чужих сессий.',
      'Один вариант — Вход → CodeMaster → Сервер → Vision API → Результат. Дай разработчику Secure API и File MCP с записью. На сервере выбери проверку сессии.',
    ],
    kit: ['dev', 'ai', 'cloud', 'image', 'validator', 'design'],
  },
  {
    title: 'Snow Park',
    topic: 'Офлайн · надёжность',
    budget: 1200,
    reward: 2300,
    brief:
      'На склоне сняли 37 кадров. Сеть пропала, ноутбук перезапустился. Сохрани очередь до выхода в сеть и доставь серию на сервер.',
    lesson:
      'Файл и состояние его доставки — разные данные. До отправки стоит записать оба на диск. Удалять задание можно после подтверждения.',
    demo: 'Для кадра №12 сохранилось «ожидает ответа». Сервер мог уже принять файл. После перезагрузки клиент этого не знает.',
    incident:
      'У 6 кадров потеряны подтверждения. Повторы ушли в сеть. В галерее должно остаться ровно 37 снимков.',
    why: 'Журнал восстановил работу после перезапуска. Проверка постоянного ID на стороне получателя предотвращает дубли даже при повторной доставке.',
    hints: [
      'Что останется на диске после потери питания? Хватит ли этого для повторной отправки?',
      'Настрой Offline Queue до передачи файлов. Для диагностики достаточно прочитать логи. Не меняй ID при повторе.',
      'Вход → OpsPilot с Offline Queue и Logs MCP на чтение → Диск с журналом → Сервер с одним эффектом на ID → Результат. Вместо диска подойдёт дисковая очередь.',
    ],
    kit: ['ops', 'dev', 'disk', 'buffer', 'cloud'],
  },
  {
    title: 'Pixel Factory',
    topic: 'Ретушь · стоимость',
    budget: 3400,
    reward: 4600,
    brief:
      'Retouch OS получил 1 000 кадров. Ретушь одного стоит 0,5 локально и 8 в облаке. Лимит на обработку — 2 500, отдельно проверь общую смету.',
    lesson:
      'Сначала оцени сложность, затем назначь модель. Сравнивай расход по всей партии, включая долю пересъёмок и проверок.',
    demo: 'Для 10 кадров, из которых 2 сложных, смешанный маршрут стоит 8 × 0,5 + 2 × 8 = 20. Отправка всей десятки в облако стоит 80.',
    incident:
      'В новой партии 200 портретов со сложным светом. Локальная ретушь этих кадров не прошла контроль. Нужны все 1 000 результатов.',
    why: '800 простых кадров стоят 400, а 200 сложных — 1 600. Всего 2 000 за ретушь. В реальном проекте качество разделения нужно проверить на своей выборке.',
    hints: [
      'Посчитай, сколько дорогих вызовов выдерживает лимит и какие фотографии без них не пройдут контроль.',
      'Дай агенту Model Routing и доступ к оценкам из журнала. После него используй шлюз или разветви поток.',
      'Вход → ModelPilot с Model Routing и Logs MCP на чтение → Шлюз моделей в режиме «По сложности» → Результат. Можно заменить шлюз маршрутизатором с двумя ветками к разным моделям.',
    ],
    kit: ['ai', 'dev', 'hybrid', 'router', 'local', 'image'],
  },
  {
    title: 'Rollback',
    topic: 'Codex · регрессии',
    budget: 1100,
    reward: 2800,
    brief:
      'В Desk OS перестало переключаться аудио. Проверь предложенный патч в репозитории и убедись, что старые функции работают.',
    lesson:
      'Сборка проверяет лишь часть условий. Сравни изменения с заданием и повтори прежние пользовательские сценарии.',
    demo: 'Переключение трека исправлено, но перестала работать пауза. Регрессионный тест должен покрывать оба действия.',
    incident: 'Вместо одного модуля Codex затронул 18 файлов. Останови посторонние правки до приёмки.',
    why: 'Ты ограничил область правки и проверил поведение плеера. В реальном проекте сохрани чужую работу и отдели её от своего патча перед откатом.',
    hints: [
      'С чего начинается проверка изменений в рабочей ветке?',
      'Передай diff агенту с инструкцией проверки регрессий. Для чтения изменений запись не нужна.',
      'Вход → Репозиторий в режиме одного модуля → BugHunter с Regression Check и Git MCP на чтение → Результат. Альтернатива — согласование diff человеком.',
    ],
    kit: ['repo', 'qa', 'dev', 'approval'],
  },
  {
    title: 'Payment Gate',
    topic: 'Webhook · авторизация',
    budget: 1300,
    reward: 3200,
    brief:
      'Photo OS открывает оригинал только после подтверждения платежа. Проверь подлинность события и оплачен ли нужный заказ на сервере.',
    lesson:
      'Страницу успеха в браузере может открыть кто угодно. Проверяй подпись события провайдера и сверяй статус, заказ, сумму и валюту с серверными данными.',
    demo: 'Если заказ №15 ожидает оплату, оплаченный заказ №16 не даёт прав на его снимки.',
    incident:
      'Провайдер прислал повторное подтверждение. На один оплаченный заказ должна приходиться одна выдача.',
    why: 'Проверка подписи исключает подделку, а уникальность операции по заказу защищает от повторного исполнения. В рабочей системе фиксация выдачи должна быть атомарной.',
    hints: [
      'Кто прислал событие и какое доказательство его происхождения есть у сервера?',
      'Проверь данные webhook до выдачи. Агенту понадобится Secure API и чтение логов. Проверь повторную доставку.',
      'Вход → Webhook с проверкой → OpsPilot с Secure API и Logs MCP на чтение → Сервер с одним эффектом на ID → Результат. Можно учесть ID заказа и на входе.',
    ],
    kit: ['hook', 'ops', 'dev', 'cloud'],
  },
  {
    title: 'Studio Boss',
    topic: 'Команда · выпуск',
    budget: 1400,
    reward: 4000,
    brief:
      'Выпусти обновление Point TV. Раздели разработку и независимую проверку. Публикация на сервере возможна только после QA.',
    lesson:
      'У разработчика есть право менять рабочую ветку. Второй участник читает diff и проверяет старые функции. Решение о выпуске должно зависеть от результата проверки.',
    demo: 'Разработчик завершил задачу. Если проверка обязательна лишь на словах, выпуск с ошибкой всё ещё возможен.',
    incident:
      'QA обнаружил регрессию. Заблокируй плохую сборку, чтобы команда могла исправить её и повторить проверку.',
    why: 'Проверка стала обязательным условием выпуска. Сбой остановил первую сборку, а после исправления повторную проверку прошла новая версия.',
    hints: [
      'Какие права нужны автору и какие нужны проверяющему?',
      'Отдай изменения из репозитория независимому QA. Что произойдёт при красном тесте?',
      'Вход → CodeMaster с Git MCP на запись → Репозиторий → BugHunter с Regression Check и Git MCP на чтение → Сервер с остановкой при сбое QA → Результат. После QA можно добавить согласование.',
    ],
    kit: ['dev', 'repo', 'qa', 'approval', 'cloud'],
  },
]

export function price({ nodes }) {
  return nodes.reduce(
    (sum, { data }) =>
      sum + [data.kind, data.skill, data.tool].reduce((n, key) => n + (catalog[key]?.cost ?? 0), 0),
    0,
  )
}

function ports(from, to) {
  return (
    !!from &&
    !!to &&
    from !== to &&
    from.data.kind !== 'output' &&
    to.data.kind !== 'input' &&
    (from.data.kind !== 'router' || ['local', 'image'].includes(to.data.kind))
  )
}

export function canLink({ nodes, edges }, source, target) {
  if (
    !ports(
      nodes.find((n) => n.id === source),
      nodes.find((n) => n.id === target),
    )
  )
    return false
  if (edges.some((e) => e.source === source && e.target === target)) return false
  const downstream = new Set([target])
  for (const id of downstream) {
    if (source === id) return false
    for (const edge of edges) if (edge.source === id) downstream.add(edge.target)
  }
  return true
}

function topology({ nodes, edges }, fail) {
  const blocks = new Map(nodes.map((n) => [n.id, { ...n, prev: [], next: [] }]))
  const inputs = nodes.filter((n) => n.data.kind === 'input')
  const outputs = nodes.filter((n) => n.data.kind === 'output')
  if (blocks.size !== nodes.length || inputs.length !== 1 || outputs.length !== 1) {
    fail(
      inputs[1]?.id ?? outputs[1]?.id ?? nodes[0]?.id,
      'Нужны один вход, один результат и уникальные узлы.',
    )
    return []
  }
  for (const { source, target } of edges) {
    const from = blocks.get(source),
      to = blocks.get(target)
    if (!ports(from, to) || from.next.includes(to)) {
      fail(source, 'Недопустимая или повторная связь. Проверь направление стрелки.')
      return []
    }
    from.next.push(to)
    to.prev.push(from)
  }
  for (const block of blocks.values()) {
    const { id, data, prev, next } = block
    if (!['agent', 'service', 'io'].includes(catalog[data.kind]?.group)) {
      fail(id, 'В поток можно добавить только узел обработки. Skill и MCP назначь агенту.')
      return []
    }
    if (!prev.length && data.kind !== 'input')
      fail(id, catalog[data.kind].name + ' не получает данные.')
    if (!next.length && data.kind !== 'output')
      fail(id, catalog[data.kind].name + ' не передаёт результат дальше.')
    block.waiting = prev.length
  }
  const order = [...blocks.values()].filter((b) => !b.waiting)
  for (const block of order) {
    for (const child of block.next) if (--child.waiting === 0) order.push(child)
  }
  if (order.length < blocks.size)
    fail(
      [...blocks.values()].find((b) => b.waiting).id,
      'Замкнутый путь. Для повторов используй очередь.',
    )
  return order
}

const jobs = [
  { agents: ['dev', 'ai'], skill: 'secure', tools: ['files', 'browser'] },
  { agents: ['ops', 'dev'], skill: 'queue', tools: ['logs', 'files'] },
  { agents: ['ai', 'dev'], skill: 'route', tools: ['logs', 'files'] },
  { agents: ['qa', 'dev'], skill: 'review', tools: ['git'] },
  { agents: ['ops', 'dev'], skill: 'secure', tools: ['logs', 'browser'] },
  { agents: ['qa'], skill: 'review', tools: ['git'] },
]
const requests = [
  'Запрос на фото блюда',
  '37 снимков со склона',
  '1 000 кадров на ретушь',
  'Патч плеера',
  'Событие платежа',
  'Кандидат на выпуск',
]
const missing = [
  'Заказчик не получил фото. Проследи путь запроса до генератора и обратно.',
  'Серия не доставлена. Найди, где завершается отправка файлов со склона.',
  'У клиента нет готовых кадров. Где в потоке выполняется ретушь?',
  'Нет отчёта о проверке функции плеера. Кто читает изменения?',
  'Нет подтверждения о выдаче оригинала. Какая сторона принимает решение о доступе?',
  'Обновление не дошло до сервера публикации.',
]
const limit = (n) => Math.max(0, Math.min(100, n))

export function simulate(graph, index, incident = false, boost = false) {
  const mission = missions[index],
    job = jobs[index]
  const errors = [],
    steps = []
  const base = price(graph)
  let cost = base,
    tokens = 0,
    load = 0,
    time = 0,
    media = 0,
    processed = 0
  let quality = 90,
    security = 100,
    reliability = 95,
    scale = 90
  function fail(id, message) {
    if (!errors.some((error) => error.id === id && error.message === message))
      errors.push({ id, message })
  }
  const order = topology(graph, fail)
  if (errors.length)
    return {
      ok: false,
      errors,
      steps,
      cost,
      tokens,
      load: boost ? Math.ceil(load * 0.75) : load,
      time,
      quality: 0,
      security: 0,
      reliability: 0,
      scale: 0,
      stars: 0,
    }

  // At a merge, only guarantees supplied by every incoming route survive.
  // Avoid enumerating an exponential number of paths on branching graphs.
  for (const block of order) {
    const { id, data, prev, next } = block
    const { kind, skill, tool, access = 'read' } = data
    const entry = catalog[kind]
    const mode = data.mode || Object.keys(entry.modes ?? {})[0]
    const facts = new Set(prev[0]?.facts)
    for (const parent of prev.slice(1))
      for (const fact of facts) if (!parent.facts.has(fact)) facts.delete(fact)
    block.facts = facts
    let seconds = 1,
      message = entry.modes?.[mode] || entry.name
    function fault(text) {
      fail(id, text)
    }
    function unsafe(text) {
      security = 0
      fault(text)
    }
    function requireAgent() {
      if (!facts.has('ready'))
        fault(
          'До этого шага нет подготовленного исполнителя. Проверь направление связи с агентом и его оснащение.',
        )
    }
    if (mode && !Object.hasOwn(entry.modes ?? {}, mode)) fault('Режим не поддерживается этим узлом.')
    if (entry.group !== 'agent' && (skill || tool))
      fault('Только агент может использовать Skill или MCP.')
    if (entry.group === 'agent') {
      tokens += entry.tokens
      seconds = entry.seconds
      load += Math.ceil(entry.tokens / 200)
      const author = index === 5 && kind === 'dev'
      const art = skill === 'prompt' && (index === 0 || !mission)
      const required = author
        ? { tools: ['git'] }
        : art
          ? { tools: ['browser', 'files'], skill: 'prompt' }
          : job
      if (skill && !entry.skills.includes(skill))
        fault('Эта инструкция несовместима со специализацией агента.')
      if (tool && !entry.tools.includes(tool)) fault('Этот MCP недоступен агенту.')
      if (access === 'admin' || (tool && !['read', 'write'].includes(access)))
        unsafe('Избыточные права. Агент может менять настройки доступа вне задачи.')
      if (required) {
        const write = author || (tool === 'files' && !art)
        if (!author && !art && !job.agents.includes(kind))
          fault('Специализация не соответствует задаче. Проверь возможности команды.')
        if (required.skill && skill !== required.skill)
          fault('Не хватает рабочей процедуры. Сверь инструкцию агента с задачей контракта.')
        if (!required.tools.includes(tool))
          fault('Агенту нечем выполнить задачу. Инструкция не даёт доступа к внешним данным.')
        else if (write && access === 'read')
          fault('Изменения не сохранены. Инструмент может только читать.')
        else if (!write && access === 'write')
          unsafe('Задача требует только чтения. Запись создаёт риск изменения исходных данных.')
      } else if (['browser', 'logs'].includes(tool) && access === 'write') {
        unsafe(
          'Для наблюдения достаточно чтения. Возможность изменять журнал или тестовый сайт избыточна.',
        )
      }
      message =
        [catalog[skill]?.name, catalog[tool]?.name, tool && (access === 'write' ? 'запись' : 'чтение')]
          .filter(Boolean)
          .join(' · ') || 'Анализ входных данных'
      if (art) {
        if (facts.has('delivered')) fault('Уточнение композиции пришло после генерации.')
        facts.add('art')
      } else if (author) {
        facts.add('patch')
      } else if (index === 3 || index === 5) {
        if (!facts.has('diff')) fault('Проверять нечего. Нужен diff из рабочей ветки до проверки.')
        if (index === 5 && incident) message = 'Регрессия при переключении экрана. Выпуск под угрозой.'
        facts.add('qa')
        if (index === 3) facts.add('delivered')
      } else if (index === 4 && !facts.has('signed')) {
        unsafe('Агент получил неподтверждённое сообщение. Где проверяются данные провайдера?')
      } else {
        facts.add('ready')
      }
    }

    switch (kind) {
      case 'input':
        message =
          requests[index] ??
          (incident ? 'Потерян ответ. Повтор пакета с прежним ID.' : 'Тестовый пакет')
        seconds = 0
        break
      case 'validator':
        facts.add('checked')
        message = 'Проверка сессии на доверенной стороне'
        break
      case 'cloud':
        load += 18
        if (mode === 'guard') {
          facts.add('checked')
          cost += 35
        }
        if (mode === 'dedup') {
          facts.add('unique')
          cost += 40
        }
        if (mode === 'gate') cost += 55
        facts.add('server')
        if (index === 1) {
          requireAgent()
          if (!facts.has('durable')) {
            reliability = 0
            fault(
              'После перезапуска нет журнала ожидающих отправок. Сервер не знает о потерянных заданиях.',
            )
          } else if (incident && !facts.has('unique')) {
            reliability = 60
            fault('37 + 6 повторов = 43 записи. Получатель не узнал прежние ID.')
          }
          message =
            incident && facts.has('unique')
              ? '37 кадров принято, 6 повторов отброшено'
              : 'Синхронизация 37 кадров'
          cost += incident ? 43 : 37
          load += incident ? 22 : 18
          facts.add('delivered')
        } else if (index === 4) {
          requireAgent()
          if (!facts.has('signed')) unsafe('У сервера нет доказательства оплаты этого заказа.')
          if (incident && !facts.has('unique')) {
            reliability = 50
            fault('Один заказ, две выдачи. Повтор подписанного события тоже подлинный.')
          }
          message =
            incident && facts.has('unique')
              ? 'Повтор проигнорирован, одна выдача'
              : 'Проверка права на оригинал'
          facts.add('delivered')
        } else if (index === 5) {
          if (!facts.has('qa')) fault('Сервер получил сборку без независимой проверки.')
          else if (incident) {
            if (mode !== 'gate' && !facts.has('approved'))
              fault('Результат QA не влияет на выпуск. Сборка с регрессией попала к клиенту.')
            else {
              steps.push({
                id,
                tokens,
                load,
                time,
                cost: cost + media + Math.ceil(tokens / 100),
                message: 'Выпуск остановлен. Патч возвращён разработчику.',
              })
              cost += 45
              tokens += 900
              seconds += 5
              message = 'Повторная проверка пройдена. Новая сборка опубликована.'
            }
          }
          facts.add('delivered')
        }
        break
      case 'disk':
      case 'buffer':
        if (index === 1) requireAgent()
        if (kind === 'buffer' || mode === 'outbox') facts.add('durable')
        if (mode === 'once') {
          if (!mission || index === 1) facts.add('unique')
          cost += 25
        }
        if (mode === 'outbox') cost += 30
        break
      case 'router':
        if (index === 2) requireAgent()
        if (next.length !== 2 || new Set(next.map((b) => b.data.kind)).size !== 2)
          fault('Разделитель ожидает два маршрута к разным моделям.')
        message = index === 2 && incident ? '800 простых · 200 сложных' : '1 000 простых · 0 сложных'
        facts.add('server')
        break
      case 'local':
      case 'image':
      case 'hybrid':
        if (
          index === 2 ||
          (!mission && (kind !== 'image' || prev.some((p) => p.data.kind === 'router')))
        ) {
          if (index === 2) requireAgent()
          const branch = prev.length === 1 && prev[0].data.kind === 'router'
          const hard = index === 2 && incident ? 200 : 0
          const remote =
            kind === 'image'
              ? branch
                ? hard
                : 1000
              : kind === 'local'
                ? 0
                : mode === 'remote'
                  ? 1000
                  : mode === 'split'
                    ? hard
                    : 0
          const local =
            kind === 'local' ? (branch ? 1000 - hard : 1000) : kind === 'hybrid' ? 1000 - remote : 0
          if (!branch && remote < hard) {
            quality = 80
            fault('200 портретов отклонены. Все сложные кадры попали в слабую модель.')
          }
          const bill = local * 0.5 + remote * 8
          media += bill
          processed += local + remote
          seconds += Math.ceil(local / 100 + remote / 50)
          load += Math.ceil(local / 25 + remote / 10)
          message = local + ' × 0,5 + ' + remote + ' × 8 = ' + bill
          if (mission && media > 2500)
            fault('Ретушь стоит ' + media + ' при лимите 2 500. Сколько кадров требуют облака?')
          facts.add('delivered')
        } else if (kind === 'image') {
          if (index === 0) {
            requireAgent()
            if (!facts.has('server'))
              unsafe('Запрос к Vision API вышел из браузера с ключом. Секрет виден посетителю.')
          }
          const count = index === 0 && incident && !facts.has('checked') ? 50 : 1
          if (count > 1)
            unsafe('Сервер скрывает ключ, но пропустил 49 чужих запросов до платного вызова.')
          const detail = mode === 'detail'
          media += count * (detail ? 95 : 45)
          processed += count
          seconds += detail ? 6 : 2
          quality = limit(quality + (detail ? 8 : 0) + (facts.has('art') ? 6 : 0))
          load += count * 14
          message = 'Сгенерировано кадров — ' + count + ' · расход ' + media
          if (!mission || index === 0) facts.add('delivered')
        }
        break
      case 'repo':
        if (index === 5 && !facts.has('patch')) fault('В ветке нет патча разработчика.')
        facts.add('diff')
        if (mode === 'scope') facts.add('scoped')
        if (index === 3)
          message =
            incident && mode !== 'scope' ? 'В diff найдено 18 файлов' : 'В diff один модуль плеера'
        break
      case 'approval':
        seconds = 25
        scale -= 25
        if (facts.has('diff')) facts.add('scoped')
        if (facts.has('qa')) facts.add('approved')
        break
      case 'hook':
        if (mode === 'raw') unsafe('Источник события не проверен. Сообщение могло прийти из браузера.')
        else facts.add('signed')
        if (mode === 'once') {
          if (!mission || index === 4) facts.add('unique')
          cost += 30
        }
        break
      case 'output':
        seconds = 0
        if (mission && !facts.has('delivered')) fault(missing[index])
        if (index === 0 && processed > 1 && security)
          fault('Заказчик просил одно фото. Несколько генераторов дублируют работу.')
        if (index === 2 && processed !== 1000)
          fault('Выполнено ' + processed + ' обработок вместо 1 000. Проверь распределение по веткам.')
        if (index === 3 && incident && !facts.has('scoped'))
          fault('Клиент получил изменения 18 файлов. Где контролируется область правки?')
        if (!mission && incident && !facts.has('unique')) {
          reliability = 50
          fault('Повтор пакета обработан дважды. Где получатель запоминает уже принятые ID?')
        }
        message = !mission && incident ? 'Повтор с тем же ID отброшен' : 'Пакет доставлен'
        break
    }
    block.finished = Math.max(0, ...prev.map((p) => p.finished)) + seconds
    time = Math.max(time, block.finished)
    steps.push({
      id,
      tokens,
      load: boost ? Math.ceil(load * 0.75) : load,
      time,
      cost: cost + media + Math.ceil(tokens / 100),
      message: entry.name + ' · ' + (errors.find((e) => e.id === id)?.message ?? message),
    })
  }
  const operations = cost - base
  const usage = Math.ceil(tokens / 100)
  cost += media + usage
  const last = order.at(-1).id
  if (mission && cost > mission.budget)
    fail(
      last,
      'Смета ' + cost + ' превышает лимит ' + mission.budget + '. Проверь стоимость узлов и операций.',
    )
  if (boost) load = Math.ceil(load * 0.75)
  if (load > 100) fail(last, 'Вычислительная нагрузка выше 100 %. Сократи лишние операции.')
  scale = limit(scale - Math.max(0, load - 50))
  load = limit(load)
  const ok = !errors.length
  if (!ok) {
    if (mission && !order.at(-1).facts.has('delivered')) quality = 0
    if (load === 100) reliability = Math.min(reliability, 50)
    steps.at(-1).message = 'Приёмка отклонена'
  }
  steps.at(-1).message +=
    ' · Сборка ' +
    base +
    ' + операции ' +
    operations +
    ' + медиа ' +
    media +
    ' + токены ' +
    usage +
    ' = ' +
    cost
  const efficient = !mission || cost <= mission.budget * 0.9
  const stars = ok ? 1 + Number(efficient) + Number(time <= 25 && scale >= 65 && quality >= 90) : 0
  return {
    ok,
    errors,
    steps,
    cost,
    tokens,
    load,
    time,
    quality,
    reliability,
    security,
    scale,
    stars,
    processed,
  }
}
