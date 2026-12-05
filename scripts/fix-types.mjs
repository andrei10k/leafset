// Declaration files cannot contain a CSS side effect import, and the bundled
// stylesheet ships as a separate file anyway. Strip it after tsc runs.
import { readFile, writeFile } from 'node:fs/promises'

const file = new URL('../dist/index.d.ts', import.meta.url)
const source = await readFile(file, 'utf8')
const cleaned = source.replace(/^import\s+'\.\/styles\/leafset\.css';\s*$/gm, '')
if (cleaned !== source) await writeFile(file, cleaned)
