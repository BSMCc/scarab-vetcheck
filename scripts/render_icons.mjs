// Rasterise the scarab brand mark into PWA / Apple icons with transparent-safe rendering.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = path.join(ROOT, 'public')
const ICONS = path.join(PUBLIC, 'icons')
fs.mkdirSync(ICONS, { recursive: true })
const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const browser = await chromium.launch({ executablePath: EDGE, headless: true })

async function render(svgFile, outFile, size, opaque = false) {
  const svg = fs.readFileSync(path.join(PUBLIC, svgFile), 'utf8')
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
  const sized = svg.replace(/<svg\s/, `<svg width="${size}" height="${size}" `)
  await page.setContent(
    `<!doctype html><html><head><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}svg{display:block;width:${size}px;height:${size}px}</style></head><body>${sized}</body></html>`,
    { waitUntil: 'load' },
  )
  await page.screenshot({ path: outFile, omitBackground: !opaque, clip: { x: 0, y: 0, width: size, height: size } })
  await page.close()
}

const gradientTile = fs.readFileSync(path.join(PUBLIC, 'logo.svg'), 'utf8')
fs.writeFileSync(path.join(PUBLIC, 'favicon.svg'), gradientTile, 'utf8')

await render('logo.svg', path.join(ICONS, 'icon-192.png'), 192)
await render('logo.svg', path.join(ICONS, 'icon-512.png'), 512)
await render('logo-maskable.svg', path.join(ICONS, 'icon-maskable-512.png'), 512, true)
await render('logo-maskable.svg', path.join(ICONS, 'apple-touch-icon.png'), 180, true)
await render('logo.svg', path.join(PUBLIC, 'logo.png'), 1024)
console.log('Brand icons rendered:', fs.readdirSync(ICONS).sort().join(', '))
await browser.close()
