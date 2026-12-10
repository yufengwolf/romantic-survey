/**
 * 社交引流截图生成器。
 *
 * 用真实 Chrome（headless + CDP）走页面流程 / 注入合法数据，截取适合
 * 小红书 / 公众号分享的场景图，输出 PNG 到 docs/screenshots/。
 *
 * 用法：npm run build && node scripts/capture-social-shots.mjs
 * 依赖：系统 Chrome（路径见 CHROME），无需 puppeteer；CDP 用 Node 22 全局 WebSocket。
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const OUT = path.join(ROOT, 'docs', 'screenshots')
const PORT = 8899
const CDP = 8898
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

fs.mkdirSync(OUT, { recursive: true })

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.json': 'application/json',
}

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0])
  let f = path.join(DIST, p === '/' ? 'index.html' : p)
  if (!f.startsWith(DIST)) { res.writeHead(403); return res.end() }
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, 'index.html')
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' })
  res.end(fs.readFileSync(f))
})
await new Promise((r) => server.listen(PORT, '127.0.0.1', r))

const profile = path.join(ROOT, '.shots-profile')
fs.rmSync(profile, { recursive: true, force: true })
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await sleep(1600)

const targets = await (await fetch(`http://127.0.0.1:${CDP}/json`)).json()
const ws = new WebSocket(targets[0].webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let seq = 0
const pending = new Map()
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
})
const send = (method, params = {}) =>
  new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })) })
const evalx = async (expr) =>
  (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value
const goto = async (p) => { await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${p}` }); await sleep(850) }
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  const file = path.join(OUT, `${name}.png`)
  fs.writeFileSync(file, Buffer.from(r.result.data, 'base64'))
  console.log('  shot ->', name)
}
// 手机视口，2x 清晰度（适合社交平台高清发布）
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })

// 构造合法结果数据（答案 + 维度分），与 Store 结构一致
const KEYS = ['emotional_foundation', 'communication_quality', 'value_alignment', 'trust_security', 'growth_future']
const mk = (arr) => {
  const answers = {}, sectionScores = {}
  KEYS.forEach((k) => (sectionScores[k] = 0))
  arr.forEach((v, i) => { answers[i + 1] = v; sectionScores[KEYS[Math.floor(i / 5)]] += v })
  return { totalScore: arr.reduce((a, b) => a + b, 0), sectionScores, answers }
}
const A = mk([4, 4, 3, 4, 4, 4, 4, 3, 4, 4, 4, 4, 4, 3, 4, 3, 4, 3, 3, 3, 4, 4, 4, 4, 4])
const B = mk([4, 4, 4, 4, 3, 4, 3, 4, 4, 4, 4, 4, 3, 4, 4, 4, 3, 4, 4, 3, 4, 4, 4, 3, 4])
const inject = async (res, sur) => evalx(`(() => {
  localStorage.setItem('results-storage', JSON.stringify({ state: ${JSON.stringify(res)}, version: 0 }))
  localStorage.setItem('survey-storage', JSON.stringify({ state: ${JSON.stringify(sur)}, version: 0 }))
  return true
})()`)
const clear = () => evalx(`(() => { localStorage.clear(); return true })()`)
const clickText = (text) => evalx(`(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.textContent.includes(${JSON.stringify(text)}))
  if (b) { b.click(); return true } return false
})()`)

console.log('Capturing social shots ->', OUT)

// 1) 首页价值主张（干净状态）
await goto('/')
await clear(); await goto('/')
await sleep(400)
await shot('01-home')

// 2) 单人名片：本地答完页（注入 A 已答、B 未答）
await goto('/')
await inject(
  { resultsA: A, resultsB: null, names: { a: '小星', b: '小月' }, theme: 'cream' },
  { participant: 'A', currentIndex: 24, answers: A.answers, isCompleted: true }
)
await goto('/local')
await sleep(600)
await shot('02-solo-card')

// 3) 邀请接力页（真实答题流程走到，确保 mode 已设置）
await clear(); await goto('/')
await clickText('开始测评'); await sleep(500)
await clickText('邀请链接接力'); await sleep(500)
await clickText('我是女生，先答'); await sleep(700)
for (let i = 0; i < 25; i++) {
  await evalx(`(() => {
    const b = [...document.querySelectorAll('button[aria-pressed]')].find(x => x.textContent.includes('非常符合'))
    if (b) { b.click(); return true } return false
  })()`)
  await sleep(360)
}
await sleep(300)
await clickText('完成答题')
await sleep(1200)
const atInvite = await evalx('location.pathname === "/invite"')
if (atInvite) await shot('03-invite')
else console.log('  ! invite flow did not reach /invite, skipped')

// 4) 结果页各场景（注入双人数据）
await clear(); await goto('/')
await inject(
  { resultsA: A, resultsB: B, names: { a: '小星', b: '小月' }, theme: 'cream' },
  { participant: 'B', currentIndex: 24, answers: B.answers, isCompleted: true }
)
await goto('/results')
await sleep(1400)
await clickText('收下结果')
await sleep(500)

const pageCount = await evalx(`(() => { const t = document.querySelector('.overflow-x-auto'); return t ? t.children.length : 0 })()`)
// 按页面实际内容命名（历史页仅在复测后出现，不能按序号硬编码）
const nameByContent = (raw) => {
  // 页面标题常用字间距（如「认 知 差 异」），去空格再匹配
  const text = raw.replace(/\s+/g, '')
  if (text.includes('带走一件小事') || text.includes('本周任务')) return 'action'
  if (text.includes('把这份结果带走') || text.includes('生成完整海报')) return 'share'
  if (text.includes('和上次比') || text.includes('跨次')) return 'history'
  if (text.includes('高光') || text.includes('瞬间')) return 'highlight'
  if (text.includes('认知差异') || text.includes('话题') || text.includes('同频')) return 'diff'
  if (text.includes('共同发光') || text.includes('补一课')) return 'summary'
  if (text.includes('默契指数') || text.includes('RELATIONSHIPTYPE')) return 'hero'
  return null
}
for (let i = 0; i < pageCount; i++) {
  await evalx(`(() => { const t = document.querySelector('.overflow-x-auto'); if (t) t.scrollLeft = ${i} * t.clientWidth; return true })()`)
  await sleep(280)
  const text = await evalx(`(() => {
    const t = document.querySelector('.overflow-x-auto')
    return t ? t.children[${i}].innerText : ''
  })()`)
  const label = nameByContent(text) || `page${i}`
  await shot(`04-result-${label}`)
}

// 5) 完整海报（点顶栏「分享」打开弹窗）
await evalx(`(() => { const t = document.querySelector('.overflow-x-auto'); if (t) t.scrollLeft = 0; return true })()`)
await sleep(250)
await clickText('分享')
await sleep(900)
await shot('05-poster')

// 6) 深色主题海报（切换主题后再截）
const toggled = await evalx(`(() => { const b = document.querySelector('button[aria-label="切换主题"]'); if (b) { b.click(); return true } return false })()`)
if (toggled) {
  await sleep(500)
  await clickText('分享')
  await sleep(900)
  await shot('05-poster-starry')
}

// 7) 思维导图 SVG -> PNG（2x 高清，便于社交平台直接转发）
const svg = fs.readFileSync(path.join(ROOT, 'docs', 'mindmap.svg'), 'utf8')
await send('Emulation.setDeviceMetricsOverride', {
  width: 1200, height: 1520, deviceScaleFactor: 2, mobile: false,
})
await evalx(`(() => {
  document.open()
  document.write(${JSON.stringify(`<body style="margin:0">${svg}</body>`)})
  document.close()
  return true
})()`)
await sleep(400)
const mindmapPng = path.join(ROOT, 'docs', 'mindmap.png')
const mm = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
fs.writeFileSync(mindmapPng, Buffer.from(mm.result.data, 'base64'))
console.log('  shot -> docs/mindmap.png')

ws.close()
chrome.kill()
server.close()
console.log('DONE ->', OUT)
