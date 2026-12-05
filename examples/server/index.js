// Reference backend for leafset. Implements exactly the contract that
// createHttpStorage() speaks, plus a /pdf endpoint.
//
//   npm install && npm start        -> http://localhost:8787
//
// Data lives in ./data (JSON + uploaded files). No database, no auth.
import express from 'express'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

const PORT = Number(process.env.PORT ?? 8787)
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`

const dataDir = path.resolve('data')
const uploadsDir = path.join(dataDir, 'uploads')
const dbFile = path.join(dataDir, 'db.json')

await mkdir(uploadsDir, { recursive: true })

let db = { blocks: [], documents: [] }
if (existsSync(dbFile)) {
  db = JSON.parse(await readFile(dbFile, 'utf8'))
}

const save = () => writeFile(dbFile, JSON.stringify(db, null, 2))

const app = express()
app.use(express.json({ limit: '10mb' }))
app.use('/uploads', express.static(uploadsDir, { maxAge: '1y', immutable: true }))

app.use((req, res, next) => {
  res.setHeader('access-control-allow-origin', req.headers.origin ?? '*')
  res.setHeader('access-control-allow-methods', 'GET,POST,DELETE,OPTIONS')
  res.setHeader('access-control-allow-headers', 'content-type,x-filename,authorization')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

// ------------------------------------------------------------------- blocks
app.get('/blocks', (req, res) => {
  res.json(db.blocks)
})

app.post('/blocks', async (req, res) => {
  const block = { ...req.body }
  if (!block.id) block.id = `saved_${randomUUID()}`
  const index = db.blocks.findIndex(candidate => candidate.id === block.id)
  if (index === -1) db.blocks.push(block)
  else db.blocks[index] = block
  await save()
  res.json(block)
})

app.delete('/blocks/:id', async (req, res) => {
  db.blocks = db.blocks.filter(block => block.id !== req.params.id)
  await save()
  res.status(204).end()
})

// ------------------------------------------------------------------ uploads
const EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg'
}

app.post('/uploads', express.raw({ type: '*/*', limit: '15mb' }), async (req, res) => {
  if (!req.body?.length) return res.status(400).json({ error: 'empty body' })
  const extension = EXTENSIONS[req.headers['content-type']] ?? 'bin'
  const name = `${randomUUID()}.${extension}`
  await writeFile(path.join(uploadsDir, name), req.body)
  res.json({ url: `${BASE_URL}/uploads/${name}`, size: req.body.length })
})

// ---------------------------------------------------------------- documents
app.get('/documents', (req, res) => {
  res.json(db.documents)
})

app.post('/documents', async (req, res) => {
  const { id, name, document } = req.body
  const saved = {
    id: id ?? `doc_${randomUUID()}`,
    name: name ?? 'Untitled',
    document,
    updatedAt: new Date().toISOString()
  }
  const index = db.documents.findIndex(candidate => candidate.id === saved.id)
  if (index === -1) db.documents.push(saved)
  else db.documents[index] = saved
  await save()
  res.json(saved)
})

app.delete('/documents/:id', async (req, res) => {
  db.documents = db.documents.filter(document => document.id !== req.params.id)
  await save()
  res.status(204).end()
})

// ---------------------------------------------------------------------- pdf
app.post('/pdf', async (req, res) => {
  const { html, title } = req.body ?? {}
  if (typeof html !== 'string') return res.status(400).json({ error: 'html is required' })

  let chromium
  try {
    ;({ chromium } = await import('playwright'))
  } catch {
    return res
      .status(501)
      .json({ error: 'playwright is not installed. Run: npx playwright install chromium' })
  }

  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
    res.setHeader('content-type', 'application/pdf')
    res.setHeader('content-disposition', `inline; filename="${title ?? 'document'}.pdf"`)
    res.send(pdf)
  } finally {
    await browser.close()
  }
})

app.listen(PORT, () => {
  console.log(`leafset example server on ${BASE_URL}`)
  console.log('  GET/POST/DELETE /blocks     GET/POST/DELETE /documents')
  console.log('  POST /uploads               POST /pdf')
})
