// Production PWA test: service worker, precache, offline reload and offline triage.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.APP_URL || 'http://127.0.0.1:4173'
const OUT = path.resolve('artifacts', 'screens')
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN' })
const page = await context.newPage()
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push(e.message))
const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
}

await page.goto(BASE + '/#/', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
const manifest = await page.evaluate(async () => {
  const link = document.querySelector('link[rel="manifest"]')
  if (!link) return null
  const res = await fetch(link.href)
  return res.ok ? res.json() : null
})
check('Web App Manifest 可读取', Boolean(manifest && manifest.name?.includes('圣甲虫宠检') && manifest.icons?.length >= 3))
check('Manifest 为 standalone 且主题色深蓝', manifest?.display === 'standalone' && manifest?.theme_color === '#0a1f3c', `${manifest?.display}/${manifest?.theme_color}`)
const swState = await page.evaluate(async () => {
  if (!('serviceWorker' in navigator)) return 'unsupported'
  const reg = await navigator.serviceWorker.ready
  return reg.active ? `${reg.active.state}:${reg.scope}` : 'no-active'
})
check('Service Worker 已激活', swState.startsWith('activated'), swState)
const cacheInfo = await page.evaluate(async () => {
  const keys = await caches.keys()
  const out = {}
  for (const key of keys) {
    const cache = await caches.open(key)
    const reqs = await cache.keys()
    out[key] = reqs.map((r) => r.url)
  }
  return out
})
const allCached = Object.values(cacheInfo).flat()
check('预缓存包含 8 个合成示教图（WebP）', allCached.filter((u) => u.includes('/samples/demo-')).length === 8, `cached=${allCached.filter((u) => u.includes('/samples/demo-')).length}`)
check('预缓存包含页面脚本与样式', allCached.some((u) => u.endsWith('.js')) && allCached.some((u) => u.endsWith('.css')))

// Go offline and exercise the main routes without a network.
await context.setOffline(true)
await page.reload({ waitUntil: 'domcontentloaded' })
await page.waitForTimeout(800)
check('离线刷新后工作台仍可渲染', (await page.locator('h1').first().innerText()).includes('把镜下的线索'))
await page.locator('a[href="#/identify"]').first().click()
await page.waitForTimeout(600)
check('离线可进入图片初筛页', (await page.locator('h1').first().innerText()).includes('先看轮廓'))
let demoOk = false
let json = null
try {
  await page.locator('.demo-card-btn').first().click()
  await page.locator('[data-testid="analysis-result"]').waitFor({ state: 'visible', timeout: 15000 })
  json = JSON.parse(await page.locator('[data-testid="analysis-result"]').getAttribute('data-result'))
  demoOk = json.candidates?.[0]?.id === 'toxocara-canis'
} catch (err) {
  console.log('offline demo error:', String(err).slice(0, 200))
}
check('离线状态下可加载示教图并完成初筛', demoOk, json ? `${json.grade}/${json.candidates?.[0]?.id}` : 'no result')

await page.goto(BASE + '/#/atlas/dirofilaria-immitis', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(650)
check('离线可打开犬恶丝虫详情', (await page.locator('h1').first().innerText()).trim() === '犬恶丝虫')
await page.locator('a[href="#/treatment"]').first().click()
await page.waitForTimeout(500)
await page.fill('[data-testid="dose-weight"]', '10')
check('离线剂量换算可用', (await page.locator('[data-testid="dose-value"]').innerText()).trim() === '500 mg')
await page.locator('.dose-calculator .segment', { hasText: '猫' }).click()
await page.selectOption('[data-testid="dose-option"]', 'ronidazole')
await page.fill('[data-testid="dose-weight"]', '4')
check('离线猫用方案筛选与换算可用', (await page.locator('[data-testid="dose-value"]').innerText()).trim() === '120 mg')
await page.locator('a[href="#/atlas"]').first().click()
await page.waitForTimeout(500)
await page.fill('[data-testid="atlas-search"]', '心丝虫')
await page.waitForTimeout(350)
check('离线图鉴检索可用', (await page.locator('.atlas-grid').innerText()).includes('犬恶丝虫'))
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(250)
await page.screenshot({ path: path.join(OUT, 'offline-atlas.png'), fullPage: false })

check('离线流程无 console/page error', errors.length === 0, errors.slice(0, 3).join(' | '))
const failed = results.filter((r) => !r.ok)
console.log(`RESULT passed=${results.length - failed.length} failed=${failed.length}`)
fs.writeFileSync(path.join(OUT, 'offline-qa.json'), JSON.stringify({ results, swState, cacheKeys: Object.keys(cacheInfo), errors }, null, 2))
await browser.close()
process.exit(failed.length ? 1 : 0)
