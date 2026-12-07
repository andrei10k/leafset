# leafset

[![CI](https://github.com/andrei10k/leafset/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/andrei10k/leafset/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@andrei10k/leafset.svg)](https://www.npmjs.com/package/@andrei10k/leafset)

Compose print-ready pages from HTML blocks. Design in the browser, export clean HTML,
print it, or turn it into a PDF.

- **Blocks are HTML.** Anything you can write as markup is a block: text, tables, an image,
  a signature. No template DSL to learn.
- **Pages are real.** Fixed paper sizes, absolute positioning, page breaks, `{{page}}` of `{{pages}}`.
- **The export is clean.** `serializeDocument()` returns one standalone HTML file with no
  editor chrome, no framework classes, no scripts. Print it or feed it to any HTML-to-PDF engine.
- **Everything is a prop.** Document, selection, zoom, saved blocks, and a callback for every
  action, so it can be wired to any backend.
- **Bring your own editor.** The block inspector is a slot: `renderBlockEditor` hands you the block
  and four callbacks, and you render TipTap, Lexical, Slate, Quill or a plain form in place of the
  markup textarea.

MIT licensed. React 18 or 19.

[Live demo](https://andrei10k.github.io/leafset/) · [npm](https://www.npmjs.com/package/@andrei10k/leafset)
· [Source](https://github.com/andrei10k/leafset) · [API](docs/api.md) · [Blocks](docs/blocks.md) ·
[PDF](docs/pdf.md) · [Issues](https://github.com/andrei10k/leafset/issues)

[![Two minute demo with narration](https://github.com/andrei10k/leafset/releases/download/demo-video/demo.jpg)](https://github.com/andrei10k/leafset/releases/download/demo-video/demo.mp4)

## How it compares

| If you reached for | What that gives you | What leafset does instead |
| --- | --- | --- |
| `@react-pdf/renderer`, `pdfmake` | A PDF assembled from React components or a JS document API | HTML you can print, host, email or hand to any PDF engine. No template DSL beyond markup, and the same document can go through several engines without being rebuilt |
| Puppeteer, Playwright, Gotenberg, DocRaptor | HTML → PDF | The editor and the print stylesheet that produce that HTML. Renderers are the second half of the job, not a competitor |
| GrapesJS, ReactPage, Craft.js, Puck | Visual builders for web pages and emails, fluid layout | Paper: millimetre page sizes, absolute positions, real page breaks, `{{page}} of {{pages}}`. Flow layout cannot express a page that has to look identical when printed |
| Documint, PDFMonkey | Hosted template services: the layout lives in their product and documents come out of their API, usually metered per document | MIT, runs in your app, keeps the layout as JSON you own and serves the HTML from your own server |

What it is not: a rich text editor (it gives you the slot and you keep the editor you already use,
see [Bring your own editor](#bring-your-own-editor)), a collaborative document, or a CMS. It is the
page layer between your data and your PDF pipeline.

## Install

```bash
npm install @andrei10k/leafset
```

The package is scoped because npm treats the bare name as too close to `leaflet`. The import and
the stylesheet path carry the scope; the component is still `Leafset`.

Or straight from the repository, if you want unreleased changes:

```bash
npm install github:andrei10k/leafset
```

```tsx
import { Leafset, blocks } from '@andrei10k/leafset'
import '@andrei10k/leafset/style.css'

export function Editor() {
  return (
    <div style={{ height: '100vh' }}>
      <Leafset blocks={blocks} onChange={document => console.log(document)} />
    </div>
  )
}
```

`<Leafset />` fills its container, so give it a height.

## The document model

Plain data, JSON round-trippable. Positions are CSS pixels (1px = 1/96in), page size is in
millimetres.

```ts
interface LeafsetDocument {
  pageSize: 'a4' | 'a5' | 'a3' | 'letter' | 'legal' | { widthMm: number; heightMm: number }
  pages: Array<{ id: string; blocks: Block[] }>
  meta?: { title?: string }
}

interface Block {
  id: string
  html?: string            // inline-styled markup, may contain {{fields}}
  type?: string            // 'html' by default, anything else needs renderBlock
  x: number                // left, in px
  y: number                // top, in px
  width?: number
  height?: number
  locked?: boolean
  hidden?: boolean
  data?: Record<string, unknown>
}
```

## A document in ten lines

```tsx
import { createDocument, createPage, uid } from '@andrei10k/leafset'

const document = createDocument('letter')
document.pages[0].blocks.push({
  id: uid(),
  html: '<h1 style="font:600 28px Georgia">Invoice</h1>',
  x: 56,
  y: 48,
  width: 400
})
```

## Export and print

```ts
import { serializeDocument, printHtml } from '@andrei10k/leafset'

const html = serializeDocument(document, { merge: { 'client-name': 'Avery' } })

printHtml(html)                    // browser print dialog, "Save as PDF"
// or send `html` to your own renderer, see docs/pdf.md
```

The editor does the same from its toolbar: **Print**, **HTML**, **JSON**.

## Merge fields

| Syntax | Meaning |
| --- | --- |
| `{{client-name}}` | Escaped value. Missing keys stay visible, so nothing silently disappears. |
| `{{{raw-html}}}` | Unescaped value. |
| `{{#items}}…{{/items}}` | Repeat for each array item. Inside, fields resolve against the item first, then the root. |
| `{{^items}}…{{/items}}` | Render when the value is empty. |
| `{{page}}` / `{{pages}}` | Current page and page count. Reserved. |

```html
<table>
  <tr><th>Description</th><th>Amount</th></tr>
  {{#items}}
  <tr><td>{{description}}</td><td>{{amount}}</td></tr>
  {{/items}}
  {{^items}}
  <tr><td colspan="2">No items</td></tr>
  {{/items}}
</table>
```

## Connect your backend

Everything the editor persists goes through one optional interface. Pass the parts your API
supports and the matching UI appears; pass nothing and the document still works, it just is not
persisted anywhere.

| Method | What it switches on |
| --- | --- |
| `listBlocks` | The **Saved** tab in the palette |
| `saveBlock` | **Save to library** on a block |
| `deleteBlock` | The bin icon on a saved block |
| `uploadImage` | Sends the picked file to your server. Without it the file is inlined as a data URL |
| `saveDocument` | `ref.saveDocument('Q1 invoice')` |
| `listDocuments` / `deleteDocument` | Nothing on their own, call them from your own list |

```ts
interface LeafsetStorage {
  listBlocks?(): Promise<BlockDefinition[]>
  saveBlock?(block: BlockDefinition): Promise<BlockDefinition>
  deleteBlock?(id: string): Promise<void>
  uploadImage?(file: File): Promise<{ url: string; width?: number; height?: number }>
  listDocuments?(): Promise<SavedDocument[]>
  saveDocument?(input: { id?: string; name: string; document: LeafsetDocument }): Promise<SavedDocument>
  deleteDocument?(id: string): Promise<void>
}
```

Documents have no built-in browser on purpose: the component owns the page, your app owns the
list. The playground's **Data → Saved** panel is the pattern to copy, load with `setDocument()`
and save through the handle.

### The HTTP contract

`createHttpStorage` is a thin adapter over three collections. If your API already looks like this
you are done; if not, rename the paths or implement the interface by hand.

```ts
const storage = createHttpStorage({
  baseUrl: '/api/leafset',                                     // relative works, same origin
  headers: () => ({ authorization: `Bearer ${getToken()}` }),   // read on every request
  credentials: 'include'                                        // for cookie sessions
})
```

Build the adapter once, at module scope or in `useMemo`. `storage` is compared by identity, so an
object created inside the component body makes the editor refetch the saved blocks on every
render.

| Request | Body | Response |
| --- | --- | --- |
| `GET {base}/blocks` | – | `BlockDefinition[]` |
| `POST {base}/blocks` | `BlockDefinition` | the stored block |
| `DELETE {base}/blocks/:id` | – | `204` |
| `POST {base}/uploads` | raw file bytes | `{ url }` |
| `GET {base}/documents` | – | `SavedDocument[]` |
| `POST {base}/documents` | `{ id?, name, document }` | the stored document |
| `DELETE {base}/documents/:id` | – | `204` |

What the server has to honour:

- **Client-generated ids.** Blocks and documents are created in the browser with their own `id`.
  Saving is an upsert on that id, not a create.
- **Return the stored object.** The editor reads the response, not the request. That is how a
  server-side rewrite (a CDN image URL, a trimmed name, `updatedAt`) reaches the UI.
- **Uploads** are a single raw body, mime type in `content-type`, file name in `x-filename`. Answer
  `{ url, width?, height? }`. Absolute URLs survive export; relative ones break as soon as the
  HTML leaves your origin.
- **Errors** are any non-2xx. The body text arrives at `onError(error, operation)` and as a
  `storage.error` action. `204` means "nothing to say".
- **CORS** from your app origin, allowing `content-type`, `x-filename` and your auth header.
- **Whole documents.** `POST /documents` carries the entire JSON; there is no patch endpoint.

`examples/server` is a 137-line Express implementation of exactly this contract, plus `POST /pdf`.

`createLocalStorage({ prefix })` is the other bundled adapter: localStorage, images as data URLs,
good enough for a demo or a single-user tool.

### When your API does not look like that

- `paths: { blocks: '/v1/block-library', documents: '/v1/quotations' }` renames the collections.
- `fetchImpl` swaps the transport: `ky`, a fetch polyfill for older runtimes, or a small wrapper
  around your own client that turns its result into a `Response` and refreshes a token on `401`.
- `onUploadImage` skips the upload contract completely. Multipart, presigned S3, two-step
  "create asset then upload", it only has to return a URL:

```tsx
<Leafset onUploadImage={async file => ({ url: await uploadToS3(file) })} />
```

### What the adapter deliberately does not do

- **No pagination, filtering or tenancy.** `listBlocks` and `listDocuments` return one array. For
  per-user data put the tenant in `baseUrl` or `paths` and scope it on the server.
- **No conflict handling.** Last write wins, keyed on `id`.
- **No retries or token refresh.** A `401` surfaces as an error, wrap `fetchImpl` if you want it
  to be silent.
- **No orphan cleanup.** Deleting a block or a document leaves the images it referenced behind.
- **No document browser.** See the table above.

## Custom blocks

In code, a block is a definition plus markup:

```ts
const quoteHeader = {
  id: 'quote-header',
  name: 'Quote header',
  category: 'Header',
  html: '<div style="font-size:22px">{{company-name}}</div>',
  defaultWidth: 704
}
```

In the app: **New block** in the palette footer creates an empty block, the inspector lets you
name it and write its markup, and **Save to library** stores it under the Saved tab. Full
walkthrough in [docs/blocks.md](docs/blocks.md).

## Bring your own editor

Leafset ships a markup textarea for authoring block HTML, not a rich text editor. `renderBlockEditor`
replaces that panel with yours, and everything around it stays: palette, canvas, snapping, history,
export.

```tsx
<Leafset
  blocks={blocks}
  renderBlockEditor={({ block, onChange, onCommit, onClose }) => (
    <MyEditor
      value={block.html ?? ''}
      onChange={html => onChange({ html })}
      onBlur={onCommit}
      onDone={onClose}
    />
  )}
/>
```

The slot receives:

| | |
| --- | --- |
| `block` | the selected block: `html`, `data`, `type`, geometry |
| `pageIndex` | which page it sits on |
| `onChange(patch)` | write a change, e.g. `onChange({ html })`. The first call opens one history step, so a burst of keystrokes undoes in one go |
| `onCommit()` | close that step: on blur, on **Done**, or after your own debounce |
| `onClose()` | clear the selection and close the panel |

Whatever renders there is a React node, so any editor works: TipTap, Lexical, Slate, Quill,
ProseMirror, CodeMirror for hand-written HTML, or three inputs and a textarea.

The playground's **Rich text** toggle is a working integration: `demo/TipTapBlockEditor.tsx` wires
TipTap to those four callbacks, toolbar included, and `demo/inlineProse.ts` normalises what it
emits. Press it in the [live demo](https://andrei10k.github.io/leafset/) and edit any block.

Two things to know before you plug one in:

- **A WYSIWYG emits semantic HTML** (`<p>`, `<h2>`, `<strong>`), while blocks are built from inline
  styles so the page looks identical in the editor, in the exported file and in every PDF engine.
  Convert on the way back, the way `inlineProse` does, or the export loses its typography.
- **Keep it for prose.** A rich text editor re-parses its content, so a block that is a flex row or an
  absolutely positioned composition collapses the moment it round-trips. Custom `type` blocks are
  better served by `renderBlock` plus a form of your own fields.

The extension list, the normalisation step in detail and the table caveat live in
[docs/blocks.md](docs/blocks.md#bring-your-own-wysiwyg).

Any block can render as React instead of HTML:

```tsx
// Return undefined to fall back to `html`.
<Leafset renderBlock={(block, { pageIndex }) =>
  block.type === 'chart' ? <MyChart data={block.data} /> : undefined
} />

// And teach the serializer the same type:
serializeDocument(document, {
  serializeBlock: block => (block.type === 'chart' ? '<img src="…">' : null)
})
```

## Props

Full reference with types and defaults: [docs/api.md](docs/api.md).

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `value` | `LeafsetDocument` | – | Controlled document |
| `defaultValue` | `LeafsetDocument` | one empty Letter page | Initial document |
| `onChange` | `(document) => void` | – | Every change, including drag frames |
| `onDocumentCommit` | `(document) => void` | – | After a gesture or edit completes |
| `blocks` | `BlockDefinition[]` | `[]` | Palette entries |
| `renderBlock` | `(block, ctx) => ReactNode` | – | Custom renderers by `type` |
| `renderBlockEditor` | `(ctx) => ReactNode` | – | Your editor for block markup: TipTap, Lexical, Slate, any React node |
| `merge` | `Record<string, unknown>` | `{}` | Values for `{{fields}}`, in preview and print |
| `storage` | `LeafsetStorage` | – | Blocks, uploads, documents |
| `selection` / `onSelectionChange` | `string \| null` | – | Controlled selection |
| `zoom` / `onZoomChange` | `number` | auto-fit | Controlled zoom |
| `readOnly` | `boolean` | `false` | No palette, no drag, no editing |
| `showPalette` / `showInspector` / `showToolbar` | `boolean` | `true` | Hide chrome |
| `labels` | `Partial<Labels>` | English | All UI strings |
| `name` | `string` | `'document'` | Export and save file name |
| `onAction` | `(action) => void` | – | Single stream of every user action |
| `onBlockAdd` `onBlockUpdate` `onBlockRemove` `onPageAdd` `onPageRemove` | callbacks | – | Per-action hooks |
| `onPrint` / `onExportHtml` / `onExportJson` | callbacks | built-in | Replace the built-in behaviour |
| `onBlockSaved` / `onBlockDeleted` / `onImageAdded` | callbacks | – | Storage results |
| `onError` | `(error, operation) => void` | – | Storage and upload failures |
| `canAddBlock` | `(definition, pageId) => boolean` | – | Veto a block before it is added |
| `pageSizes` | `('a4' \| 'a5' \| 'a3' \| 'letter' \| 'legal')[]` | `['a4','letter','legal']` | Toolbar options |

Imperative handle, for toolbars outside the component:

```tsx
const ref = useRef<LeafsetHandle>(null)
ref.current?.getHtml()
ref.current?.print()
ref.current?.addBlock(definition)
ref.current?.saveDocument('Q1 invoice')
```

## Keyboard

| Key | |
| --- | --- |
| Arrows | Nudge the selected block 1px, 10px with Shift |
| Delete / Backspace | Delete the block |
| Cmd/Ctrl + D | Duplicate |
| Cmd/Ctrl + Z | Undo |
| Cmd/Ctrl + Shift + Z | Redo |
| Escape | Clear selection |

## Theming

The stylesheet is a separate file, imported once:

```ts
import '@andrei10k/leafset/style.css'
```

On top of it you have two layers.

**1. The `theme` prop.** Tokens become CSS custom properties on the root element. Anything you
leave out keeps the default.

```tsx
<Leafset theme={{ accent: '#2b5c8a', canvas: '#eaeef1', radius: '2px' }} />
```

| Token | CSS variable | Default | Used for |
| --- | --- | --- | --- |
| `canvas` | `--ls-canvas` | `#ececeb` | area behind the pages |
| `panel` | `--ls-panel` | `#ffffff` | toolbar, palette, inspector |
| `surface` | `--ls-surface` | `#f7f7f5` | hover fills |
| `ink` | `--ls-ink` | `#16181a` | primary text, action bar |
| `inkSoft` | `--ls-ink-2` | `#3a3e42` | secondary text, icons |
| `muted` | `--ls-muted` | `#6e7378` | labels, hints |
| `line` | `--ls-line` | `#e4e5e4` | borders |
| `lineStrong` | `--ls-line-strong` | `#c7c9c8` | hover borders, handles |
| `accent` | `--ls-accent` | `#16181a` | selection, guides, primary button |
| `accentInk` | `--ls-accent-ink` | `#ffffff` | text on `accent` |
| `danger` | `--ls-danger` | `#b3261e` | destructive actions |
| `radius` / `radiusSmall` | `--ls-radius` / `--ls-radius-sm` | `6px` / `4px` | corners |
| `font` / `mono` | `--ls-font` / `--ls-mono` | system stacks | type |

**2. Plain CSS.** Class names are prefixed `ls-` and every rule reads those variables, so a
`className` plus your own rules covers anything the tokens do not.

`themeToStyle(theme)` returns the same properties as a style object, for a host toolbar that
should match the editor:

```tsx
import { themeToStyle } from '@andrei10k/leafset'

<div style={themeToStyle({ accent: '#2b5c8a' })}>…</div>
```

Skipping the CSS import is also valid: nothing is styled, and you supply the rules yourself. The
demo's Slate and Terracotta options exist to prove the tokens are enough for a real rebrand.

## Local development

```bash
git clone https://github.com/andrei10k/leafset.git
cd leafset
npm install
npm run dev          # playground on http://localhost:5173
npm test             # serializer, template engine, document operations
npm run build        # dist/leafset.js, .cjs, .css, .d.ts
```

The playground persists to `localStorage`, so whatever you make there stays in your browser.
Bugs and ideas: [github.com/andrei10k/leafset/issues](https://github.com/andrei10k/leafset/issues).

## The playground site

`index.html` plus `demo/` build to a static site, which is what runs at
[andrei10k.github.io/leafset](https://andrei10k.github.io/leafset/):

```bash
npm run build:site     # site/
npm run preview:site   # http://localhost:4173/leafset/
```

`.github/workflows/pages.yml` deploys it on every push to `main`. Turn it on once under
**Settings → Pages → Source: GitHub Actions**. The base path comes from `SITE_BASE`
(`/leafset/` by default); use `SITE_BASE=/` for a custom domain or a `<user>.github.io`
repository.

There is no backend behind the site. Blocks, documents and images live in the visitor's browser
through `createLocalStorage` (images are capped at 512 KB, the quota is small), and the PDF comes
from the browser's own print dialog, which is also the highest fidelity path.

Turn the bundled templates into files you can inspect:

```bash
npm run export:samples   # out/*.html
npm run pdf:samples      # out/*.pdf, rendered with your installed Chrome
```

## License

MIT
