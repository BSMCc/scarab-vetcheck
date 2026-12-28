// Render the printable report with print media emulation for visual checks.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
const BASE = process.env.APP_URL || 'http://127.0.0.1:4173'
const OUT = path.resolve('artifacts', 'screens')
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const page = await browser.newPage({ viewport: { width: 900, height: 1300 } })
const record = {
  id: 'demo-print-record',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  patientName: '豆豆',
  caseNo: '2026-0128',
  species: 'dog',
  breed: '柯基',
  age: '2 岁',
  weight: '10',
  sampleType: '粪便样本',
  method: '粪便漂浮法',
  parasiteIds: ['dirofilaria-immitis', 'ancylostoma-caninum'],
  status: 'pending',
  notes: '镜检见钩虫卵；心丝虫抗原筛查阳性待复核，建议结合超声与复查。',
  doctor: '李医生',
}
await page.goto(BASE + '/#/cases', { waitUntil: 'networkidle' })
await page.evaluate((rec) => {
  localStorage.removeItem('chongjian.cases.v1')
  localStorage.setItem('scarab.cases.v1', JSON.stringify([rec]))
}, record)
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(400)
await page.locator('.case-actions .btn-green', { hasText: '报告' }).click()
await page.waitForSelector('[data-testid="print-sheet"]')
await page.waitForTimeout(500)
await page.emulateMedia({ media: 'print' })
await page.waitForTimeout(300)
const info = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, sheetH: document.querySelector('.print-sheet')?.getBoundingClientRect().height, modalCount: document.querySelectorAll('.modal').length }))
console.log('print layout:', info)
await page.screenshot({ path: path.join(OUT, 'print-preview.png'), fullPage: true })
await page.emulateMedia({ media: 'screen' })
await page.pdf({ path: path.join(OUT, 'print-preview.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '11mm', right: '11mm' } })
// clean up seeded record
await page.evaluate(() => {
  localStorage.removeItem('scarab.cases.v1')
  localStorage.removeItem('chongjian.cases.v1')
})
await browser.close()
