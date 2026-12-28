// Quick browser smoke test: navigates all pages, captures screenshots and console errors.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.APP_URL || 'http://127.0.0.1:5173'
const OUT = path.resolve('artifacts', 'screens')
fs.mkdirSync(OUT, { recursive: true })
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'

const browser = await chromium.launch({ executablePath: edge, headless: true, args: ['--no-first-run', '--disable-features=msEdgeSidebarV2'] })
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
const page = await context.newPage()
const errors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
})
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
const routes = [
  ['dashboard', '/#/'],
  ['atlas', '/#/atlas'],
  ['detail', '/#/atlas/dirofilaria-immitis'],
  ['identify', '/#/identify'],
  ['treatment', '/#/treatment'],
  ['cases', '/#/cases'],
  ['about', '/#/about'],
]
for (const [name, route] of routes) {
  await page.goto(BASE + route, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(OUT, `desktop-${name}.png`), fullPage: true })
  const title = await page.locator('h1').first().textContent().catch(() => '(no h1)')
  console.log(`[${name}] title=${JSON.stringify(title?.trim().slice(0, 50))} bodyWidth=${await page.evaluate(() => document.documentElement.scrollWidth)} viewport=${await page.evaluate(() => window.innerWidth)}`)
}
console.log('errors:', errors.length ? errors : 'none')
fs.writeFileSync(path.join(OUT, 'desktop-errors.json'), JSON.stringify(errors, null, 2))
await browser.close()
