// Renders out/*.html to PDF with the Chrome you already have installed.
// This is the same call your own server would make, see docs/pdf.md.
//   npm run export:samples && npm run pdf:samples
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'

const outDir = resolve('out')
await mkdir(outDir, { recursive: true })

const files = (await readdir(outDir)).filter(name => name.endsWith('.html'))
if (files.length === 0) {
  console.error('No html files in out/. Run: npm run export:samples')
  process.exit(1)
}

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()

for (const name of files) {
  const html = await readFile(resolve(outDir, name), 'utf8')
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
  const target = resolve(outDir, name.replace(/\.html$/, '.pdf'))
  await writeFile(target, pdf)
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
  console.log(`${name} -> ${(pdf.length / 1024).toFixed(1)} kB, ~${pages} page(s)`)
}

await browser.close()
