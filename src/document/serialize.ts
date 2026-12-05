import type { Block, LeafsetDocument, Page, PageSize, ResolvedPageSize } from './types'
import { resolvePageSize } from './page-size'
import { renderTemplate, type TemplateData } from './template'

export interface BlockContext {
  pageIndex: number
  pageCount: number
  pageSize: ResolvedPageSize
  merge: TemplateData
}

export interface SerializeOptions {
  /** Values for `{{placeholders}}`. `page` and `pages` are reserved. */
  merge?: TemplateData
  /** Overrides `document.pageSize`. */
  pageSize?: PageSize
  /** `<title>` of the exported document. */
  title?: string
  /** `<html lang>`. Defaults to `en`. */
  lang?: string
  /** Extra CSS appended after the built-in print rules. */
  css?: string
  /** Return the markup for a block, or `null` to skip it. */
  serializeBlock?: (block: Block, context: BlockContext) => string | null
}

const escapeAttribute = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const number = (value: number): string => String(Math.round(value * 100) / 100)

export function documentCss(size: ResolvedPageSize): string {
  return `@page { size: ${number(size.widthMm)}mm ${number(size.heightMm)}mm; margin: 0; }
:root { --leafset-page-width: ${number(size.widthMm)}mm; --leafset-page-height: ${number(
    size.heightMm
  )}mm; }
*, *::before, *::after { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
html { background: #ffffff; }
body {
  margin: 0;
  color: #1b1917;
  background: #ffffff;
  font-family: ui-sans-serif, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.leafset-doc { display: block; }
.leafset-page {
  position: relative;
  width: var(--leafset-page-width);
  height: var(--leafset-page-height);
  overflow: hidden;
  background: #ffffff;
  break-after: page;
  page-break-after: always;
}
.leafset-page:last-child { break-after: auto; page-break-after: auto; }
.leafset-block { position: absolute; }
.leafset-block img { max-width: 100%; height: auto; }
.leafset-block table { border-collapse: collapse; }
@media screen {
  body { background: #ece9e3; padding: 32px 16px; }
  .leafset-page {
    margin: 0 auto 24px;
    box-shadow: 0 1px 2px rgba(27, 25, 23, 0.08), 0 18px 40px -24px rgba(27, 25, 23, 0.45);
  }
}
@media print {
  body { background: #ffffff; padding: 0; }
  .leafset-page { margin: 0; box-shadow: none; }
}`
}

export function serializeBlock(block: Block, context: BlockContext, options: SerializeOptions = {}): string {
  if (block.hidden) return ''
  if (options.serializeBlock) {
    const custom = options.serializeBlock(block, context)
    if (custom === null) return ''
    if (custom !== undefined) return custom
  }
  const html = renderTemplate(block.html ?? '', context.merge)
  if (!html.trim()) return ''

  const style = [`left:${number(block.x)}px`, `top:${number(block.y)}px`]
  if (block.width !== undefined) style.push(`width:${number(block.width)}px`)
  if (block.height !== undefined) style.push(`height:${number(block.height)}px`)

  const type = block.type && block.type !== 'html' ? ` data-type="${escapeAttribute(block.type)}"` : ''
  return `<div class="leafset-block" style="${style.join(';')}"${type}>${html}</div>`
}

export function serializePage(
  page: Page,
  context: Omit<BlockContext, 'merge'> & { merge: TemplateData },
  options: SerializeOptions = {}
): string {
  const blocks = page.blocks
    .map(block => serializeBlock(block, context, options))
    .filter(Boolean)
    .join('\n')

  return `<section class="leafset-page" data-page="${context.pageIndex + 1}">
${blocks}
</section>`
}

/**
 * Turns a document into a standalone HTML file: no stylesheet links, no
 * editor chrome, no external state. Print it, mail it, feed it to any
 * HTML-to-PDF engine.
 */
export function serializeDocument(doc: LeafsetDocument, options: SerializeOptions = {}): string {
  const size = resolvePageSize(options.pageSize ?? doc.pageSize)
  const pages = doc.pages.length ? doc.pages : [{ id: 'page_1', blocks: [] }]
  const baseMerge = options.merge ?? {}

  const body = pages
    .map((page, pageIndex) =>
      serializePage(
        page,
        {
          pageIndex,
          pageCount: pages.length,
          pageSize: size,
          merge: { ...baseMerge, page: pageIndex + 1, pages: pages.length }
        },
        options
      )
    )
    .join('\n')

  const title = escapeAttribute(options.title ?? (doc.meta?.title as string) ?? 'Document')
  const extra = options.css ? `\n${options.css}` : ''

  return `<!doctype html>
<html lang="${escapeAttribute(options.lang ?? 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
${documentCss(size)}${extra}
</style>
</head>
<body>
<div class="leafset-doc">
${body}
</div>
</body>
</html>`
}
