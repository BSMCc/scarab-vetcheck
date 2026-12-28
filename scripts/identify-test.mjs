// Exercises all eight synthetic demo samples through the real browser pipeline.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.APP_URL || 'http://127.0.0.1:5173'
const OUT = path.resolve('artifacts', 'screens')
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push(e.message))
await page.goto(BASE + '/#/identify', { waitUntil: 'networkidle' })
await page.waitForTimeout(400)
const demoButtons = page.locator('.demo-card-btn')
console.log('demo buttons:', await demoButtons.count())
const EXPECTED = [
  'toxocara-canis',
  'ancylostoma-caninum',
  'trichuris-vulpis',
  'cystoisospora-canis',
  'giardia-duodenalis',
  'otodectes-cynotis',
  'demodex-spp',
  'ctenocephalides-felis',
]
const results = []
for (let i = 0; i < (await demoButtons.count()); i++) {
  await demoButtons.nth(i).click()
  await page.waitForTimeout(120)
  await page.locator('.result-loading').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {})
  await page.locator('[data-testid="analysis-result"]').waitFor({ state: 'visible', timeout: 15000 })
  const raw = await page.locator('[data-testid="analysis-result"]').getAttribute('data-result')
  const parsed = JSON.parse(raw)
  const imgAlt = await page.locator('.demo-card-btn').nth(i).locator('.demo-info strong').innerText()
  const expected = EXPECTED[i]
  const topId = parsed.candidates?.[0]?.id
  const ok = topId === expected
  results.push({ demo: imgAlt, expected, topId, ok, grade: parsed.grade, quality: parsed.quality, ...parsed })
  console.log(`[${i}] ${ok ? 'PASS' : 'FAIL'} ${imgAlt}: quality=${parsed.grade}·${parsed.quality}, expected=${expected}, top=${parsed.candidates.slice(0, 3).map((c) => `${c.id}:${c.percent}(${c.band})`).join(', ')}`)
  if (i === 0) {
    await page.waitForTimeout(450)
    await page.screenshot({ path: path.join(OUT, 'desktop-identify-result.png'), fullPage: true })
  }
}
console.log('errors:', errors.length ? errors : 'none')
fs.writeFileSync(path.join(OUT, 'identify-results.json'), JSON.stringify(results, null, 2))
const failed = results.filter((r) => !r.ok)
console.log(`RESULT top1=${results.length - failed.length}/${results.length} consoleErrors=${errors.length}`)
await browser.close()
process.exit(failed.length || errors.length ? 1 : 0)
