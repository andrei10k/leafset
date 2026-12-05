// Writes the example templates to out/*.html so you can open them in a
// browser and print, without starting the editor.
//   npm run export:samples
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { serializeDocument, templates } from '../dist/leafset.js'

await mkdir('out', { recursive: true })

for (const template of templates) {
  const html = serializeDocument(template.document, {
    merge: template.data,
    title: template.name
  })
  const file = resolve('out', `${template.id}.html`)
  await writeFile(file, html)
  console.log(`${file} (${(html.length / 1024).toFixed(1)} kB)`)
}
