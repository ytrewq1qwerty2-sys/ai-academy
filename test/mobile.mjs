import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const { chromium, devices } = createRequire(import.meta.url)('playwright')
await mkdir('output/playwright', { recursive: true })
let legacy = !process.env.SITE
const server = createServer(async (req, res) => {
  const f = req.url.replace(/^\/ai-academy\//, '') || 'index.html'
  if (!/^(assets\/[\w.-]+|index.html|sw.js|manifest.json|icon.svg|touch.png)$/.test(f))
    return res.writeHead(404).end()
  const data =
    legacy && ['index.html', 'sw.js', 'manifest.json', 'icon.svg'].includes(f)
      ? execFileSync('git', ['show', 'f851c76:' + f])
      : await readFile(f)
  res.setHeader(
    'content-type',
    {
      js: 'application/javascript',
      css: 'text/css',
      html: 'text/html',
      svg: 'image/svg+xml',
      png: 'image/png',
      webp: 'image/webp',
      json: 'application/json',
    }[f.split('.').pop()],
  )
  res.end(data)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const browser = await chromium.launch({ executablePath: process.env.CHROME })
const p = await browser.newPage({
  ...devices['iPhone 13'],
  defaultBrowserType: 'chromium',
  deviceScaleFactor: 1,
})
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message)
})
p.setDefaultTimeout(10000)
const snap = async (name) => {
  await p.waitForTimeout(330)
  await p.screenshot({ path: 'output/playwright/' + name + '.png' })
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
}
const tap = async (name) => p.getByText(name, { exact: true }).first().tap()
const btn = (name) => p.getByRole('button', { name, exact: true }).tap()
const url = process.env.SITE || 'http://127.0.0.1:' + server.address().port + '/ai-academy/'
try {
  if (legacy) {
    const old = await browser.newPage({ ...devices['iPhone 13'], defaultBrowserType: 'chromium' })
    old.setDefaultTimeout(9000)
    await old.goto(url)
    await old.getByText('Burger Lab').tap()
    await old.getByText('CodeMaster').tap()
    await old.getByText('Secure API').tap()
    const before = await old.evaluate(async () => {
      await navigator.serviceWorker.ready
      return localStorage.getItem('academy-v2')
    })
    legacy = false
    await old.reload()
    await old.getByText('Продолжить сборку').waitFor()
    await old.waitForFunction(async () =>
      (await caches.keys()).some((k) => k.startsWith('academy-studio-') && k !== 'academy-studio-v2'),
    )
    await old.waitForTimeout(1300)
    await old.context().setOffline(true)
    await old.reload()
    await old.getByText('Продолжить сборку').tap()
    await old.getByText('CodeMaster').waitFor()
    const saved = await old.evaluate(() => [
      localStorage.getItem('academy-v2'),
      JSON.parse(localStorage.getItem('academy-v3')),
    ])
    assert.equal(saved[0], before)
    assert.equal(saved[1].boards[0].nodes[2].data.skill, 'secure')
    await old.close()
    console.log('Studio 0.2 service worker + save upgrade OK')
  }
  await p.goto(url)
  await p.waitForSelector('canvas[data-ready],.flat', { timeout: 15000 })
  const has3D = await p.locator('canvas[data-ready]').count()
  console.log('WebGL', has3D)
  if (has3D) {
    await p.waitForTimeout(2950)
    await snap('home')
    await btn('Город и оборудование')
    await btn('Город')
    await p.waitForTimeout(850)
    await snap('skyline')
    await tap('Снять вывеску')
    await tap('Нанять Пикселя · подсказки за 180 ₡')
    await btn('Приблизить')
    await p.waitForTimeout(1000)
    await btn('Сделать снимок')
    await p.getByText('Снять ещё').waitFor()
    await snap('photo')
    const shot = p.waitForEvent('download')
    await p.getByLabel('Скачать фото').tap()
    const jpg = await readFile(await (await shot).path())
    assert.equal(jpg.readUInt16BE(), 0xffd8)
    await btn('Общий вид')
    await p.waitForTimeout(1200)
    const box = await p.locator('.viewport canvas').boundingBox()
    await p.touchscreen.tap(box.x + box.width * 0.24, box.y + box.height * 0.49)
    await btn('Позвать')
    await p.waitForTimeout(1800)
    await snap('visitor')
    await btn('К столу')
    await btn('Сервер')
    await tap('Установить вторую · 350 ₡')
    await p.reload()
    await btn('Город и оборудование')
    await btn('Сервер')
    await p.getByText('2 стойки · нагрузка −25%').waitFor()
    await p.waitForTimeout(890)
    await snap('hardware')
    const upgraded = await p.evaluate(() => JSON.parse(localStorage.getItem('academy-v3')))
    assert.equal(upgraded.cash, 1470)
    assert(upgraded.boost && upgraded.scout)
    await btn('Общий вид')
    await tap('Вернуться в Burger Lab')
  } else await snap('home')
  await p.getByText('Взять заказ').tap()
  await tap('Двойной смэш')
  await btn('Отправить задание')
  await tap('Уточнить задание')
  await tap('Фото справа')
  await tap('Цена 490 ₽')
  await btn('Отправить задание')
  await p.getByText('Передать в Codex').waitFor()
  await p.waitForTimeout(1100)
  await snap('draft')
  await tap('Передать в Codex')
  await p.getByText('Посмотреть отчёт').waitFor()
  await snap('alert')
  await tap('Посмотреть отчёт')
  await snap('lumi')
  await tap('Передать Codex')
  await p.locator('.skill').first().tap()
  await snap('code')
  await tap('Настроить доступ к API')
  await p.getByText(/не может записать/).waitFor()
  await p.locator('.toggles').first().getByText('Запись').tap()
  await p.locator('.skill').last().tap()
  await tap('Настроить доступ к API')
  await snap('route')
  const from = await p.locator('.token').boundingBox(),
    to = await p.locator('.m1').boundingBox()
  await p.mouse.move(from.x + 22, from.y + 22)
  await p.mouse.down()
  await p.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 6 })
  await p.mouse.up()
  await tap('Подключить хранилище')
  await tap('Отозвать старый ключ')
  await p.reload()
  await tap('Выпустить новый ключ')
  await snap('rotated')
  await tap('Передать Луми')
  await p.locator('.toggles').last().getByText('Чтение').tap()
  await p.waitForTimeout(480)
  await snap('delegation')
  await tap('Поручить проверку')
  await p.getByText('Вернуть в Codex').waitFor()
  await p.waitForTimeout(920)
  await snap('requests')
  await tap('Вернуть в Codex')
  await tap('Настроить доступ к API')
  await tap('По сессии')
  await tap('Поручить проверку')
  await p.getByText('Отдать меню клиенту').waitFor()
  await snap('passed')
  await p.reload()

  await tap('Отдать меню клиенту')
  await p.waitForTimeout(1100)
  await snap('delivered')
  await p.getByText('150 XP', { exact: true }).waitFor()
  const accepted = await p.evaluate(() => JSON.parse(localStorage.getItem('academy-v3')))
  assert.equal(accepted.live.secret, 'new')
  assert.equal(accepted.cash, (has3D ? 1470 : 2000) + 952)
  assert.equal(accepted.completed.length, 1)
  await p.context().clearCookies()
  await p.evaluate(() => localStorage.removeItem('academy-v3'))
  await p.reload()
  await tap('Открыть контракт')
  await snap('brief')
  await tap('Собрать систему')
  await btn('Добавить после Вход')
  await tap('CodeMaster')
  for (const v of ['Secure API', 'File MCP', 'Запись']) await tap(v)
  await snap('agent')
  await tap('Готово')
  await btn('Добавить после CodeMaster')
  await tap('Сервер')
  await tap('Готово')
  await btn('Добавить после Сервер')
  await tap('Vision API')
  await tap('Готово')
  await snap('graph-open')
  await p.locator('.react-flow__node').filter({ hasText: 'Vision API' }).locator('.source').tap()
  await p.locator('.react-flow__node').filter({ hasText: 'Результат' }).tap()
  await snap('graph')
  await tap('Запустить')
  await snap('running')
  await p.getByText('Система остановлена').waitFor()
  await snap('incident')
  await tap('К схеме')
  await p.locator('.react-flow__node').filter({ hasText: 'Сервер' }).tap()
  await tap('Ключ + проверка сессии')
  await tap('Готово')
  await tap('Запустить')
  await p.getByText('Контракт принят').waitFor()
  await snap('win')
  await tap('В кампанию')
  await snap('campaign')
  await tap('Профиль')
  await tap('Включить светлую тему')
  const download = p.waitForEvent('download')
  await tap('Экспорт прогресса')
  const file = await (await download).path()
  const state = JSON.parse(await readFile(file))
  assert.equal(state.xp, 150)
  assert.equal(state.cash, 2952)
  assert.equal(state.boards[0].edges.length, 4)
  p.on('dialog', (d) => d.accept())
  await p.locator('input').setInputFiles(file)
  await p.locator('.project').waitFor()
  await snap('light')
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await p.context().setOffline(true)
  await p.reload()
  await tap('Кампания')
  await tap('Burger Lab')
  await tap('Собрать систему')
  await p.locator('.react-flow__node').nth(4).waitFor()
  assert.equal(await p.locator('.react-flow__node').count(), 5)
  await tap('Запустить')
  await p.getByText('Повтор без выплаты').waitFor()
  await snap('offline')
  await tap('В кампанию')
  for (const [client, chain] of [
    [
      'Snow Park',
      [
        ['OpsPilot', 'Offline Queue', 'Logs MCP'],
        ['Диск', 'Файлы + журнал отправки'],
        ['Сервер', 'Один эффект на ID'],
      ],
    ],
    [
      'Pixel Factory',
      [
        ['ModelPilot', 'Model Routing', 'Logs MCP'],
        ['Шлюз моделей', 'По сложности'],
      ],
    ],
  ]) {
    await tap(client)
    await tap('Собрать систему')
    let src = 'Вход'
    for (const [name, ...choices] of chain) {
      await btn('Добавить после ' + src)
      await p.locator('dialog').getByText(name, { exact: true }).tap()
      for (const label of choices) await p.locator('dialog').getByText(label, { exact: true }).tap()
      await tap('Готово')
      src = name
    }
    await p.locator('.react-flow__node').filter({ hasText: src }).locator('.source').tap()
    await p.locator('.react-flow__node').filter({ hasText: 'Результат' }).tap()
    await tap('Запустить')
    await p.getByText('Контракт принят').waitFor()
    await snap(client.split(' ')[0])
    await tap('В кампанию')
  }
  await tap('Профиль')
  await p.getByText('450 XP', { exact: true }).waitFor()
  assert.deepEqual(errors, [])
  console.log('Mobile contract, incident, settlement, import, offline replay OK', url)
} finally {
  if (!p.isClosed()) await snap('last')
  await browser.close()
  server.close()
}
