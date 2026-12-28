// Mobile viewport visual QA: captures key screens and reports overflow/visibility.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.APP_URL || 'http://127.0.0.1:5173'
const OUT = path.resolve('artifacts', 'screens')
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'zh-CN',
})
const page = await context.newPage()
const errors = []
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()) })
page.on('pageerror', (err) => errors.push(err.message))
page.on('dialog', async (d) => { await d.accept() })
const problems = []

async function go(hash) {
  await page.goto(BASE + '/#' + hash, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
}
async function inspect(name, { fullPage = true } = {}) {
  await page.waitForTimeout(350)
  const metrics = await page.evaluate(() => {
    const de = document.documentElement
    const nav = document.querySelector('.bottom-nav')
    const side = document.querySelector('.sidebar')
    const smallTargets = [...document.querySelectorAll('button, a.btn, .bottom-link')]
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && r.height < 32
      }).length
    return {
      sw: de.scrollWidth,
      cw: de.clientWidth,
      navDisplay: nav ? getComputedStyle(nav).display : 'none',
      sidebarDisplay: side ? getComputedStyle(side).display : 'none',
      smallTargets,
    }
  })
  const overflow = metrics.sw > metrics.cw + 1
  const navOk = metrics.navDisplay === 'flex' && metrics.sidebarDisplay === 'none'
  if (overflow) problems.push(`${name}: horizontal overflow ${metrics.sw} > ${metrics.cw}`)
  if (!navOk) problems.push(`${name}: mobile nav/sidebar state unexpected ${metrics.navDisplay}/${metrics.sidebarDisplay}`)
  console.log(`${name}: width=${metrics.sw}/${metrics.cw} nav=${metrics.navDisplay} sidebar=${metrics.sidebarDisplay}`)
  await page.screenshot({ path: path.join(OUT, `mobile-${name}.png`), fullPage })
}

await go('/')
await inspect('dashboard')
await page.locator('.hero-search').scrollIntoViewIfNeeded()
await inspect('dashboard-viewport', { fullPage: false })

await go('/atlas')
await inspect('atlas')
await page.fill('[data-testid="atlas-search"]', '心丝虫')
await page.waitForTimeout(350)
await inspect('atlas-search', { fullPage: false })

await go('/atlas/dirofilaria-immitis')
await inspect('detail')
await page.locator('.drug-row .btn-green').first().scrollIntoViewIfNeeded()
await page.locator('.drug-row .btn-green').first().click()
await page.waitForSelector('.modal')
await page.fill('[data-testid="modal-weight"]', '12')
await page.waitForTimeout(500)
await page.screenshot({ path: path.join(OUT, 'mobile-dose-modal.png'), fullPage: false })
const doseValue = await page.locator('[data-testid="dose-value"]').innerText()
console.log('mobile dose modal value:', doseValue)
await page.locator('.modal-head .icon-btn').click()

await go('/identify')
await inspect('identify')
await page.locator('.demo-card-btn').first().click()
await page.locator('[data-testid="analysis-result"]').waitFor({ state: 'visible', timeout: 15000 })
await page.waitForTimeout(450)
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(300)
await inspect('identify-result')
await page.locator('.candidate-card').first().scrollIntoViewIfNeeded()
await page.waitForTimeout(300)
await page.screenshot({ path: path.join(OUT, 'mobile-identify-candidate.png'), fullPage: false })

await go('/treatment')
await inspect('treatment')
await page.fill('[data-testid="dose-weight"]', '8.5')
await page.locator('.dose-result').scrollIntoViewIfNeeded()
await page.waitForTimeout(300)
await page.screenshot({ path: path.join(OUT, 'mobile-dose-result.png'), fullPage: false })

await go('/cases?new=1&parasite=toxocara-canis')
await page.waitForSelector('#case-form')
await page.waitForTimeout(500)
await page.screenshot({ path: path.join(OUT, 'mobile-case-form.png'), fullPage: false })
await page.locator('.modal-foot .btn-ghost').click()
await go('/cases')
await inspect('cases')

await go('/about')
await inspect('about')
await page.locator('#vision').scrollIntoViewIfNeeded()
await page.waitForTimeout(300)
await page.screenshot({ path: path.join(OUT, 'mobile-about-vision.png'), fullPage: false })

console.log('console errors:', errors.length ? errors.slice(0, 5) : 'none')
console.log('problems:', problems.length ? problems : 'none')
fs.writeFileSync(path.join(OUT, 'mobile-qa.json'), JSON.stringify({ problems, errors, doseValue }, null, 2))
await browser.close()
