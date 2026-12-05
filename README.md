# leafset

Compose print-ready pages from HTML blocks. Design in the browser, export clean HTML,
print it, or turn it into a PDF.

- **Blocks are HTML.** Anything you can write as markup is a block: text, tables, an image,
  a signature. No template DSL to learn.
- **Pages are real.** Fixed paper sizes, absolute positioning, page breaks, `{{page}}` of `{{pages}}`.
- **The export is clean.** `serializeDocument()` returns one standalone HTML file with no
  editor chrome, no framework classes, no scripts. Print it or feed it to any HTML-to-PDF engine.
- **Everything is a prop.** Document, selection, zoom, saved blocks, and a callback for every
  action, so it can be wired to any backend.

MIT licensed. React 18 or 19.

![Leafset editor](docs/editor.jpg)

## Install

```bash
npm install leafset
```

```tsx
import { Leafset, blocks } from 'leafset'
import 'leafset/style.css'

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
import { createDocument, createPage, uid } from 'leafset'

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
import { serializeDocument, printHtml } from 'leafset'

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

## Saving blocks, images and documents

Pass a `storage` adapter. Every method is optional and the UI hides what you do not provide.

```ts
interface LeafsetStorage {
  listBlocks?(): Promise<BlockDefinition[]>
  saveBlock?(block: BlockDefinition): Promise<BlockDefinition>
  deleteBlock?(id: string): Promise<void>
  uploadImage?(file: File): Promise<{ url: string }>
  listDocuments?(): Promise<SavedDocument[]>
  saveDocument?(input: { id?: string; name: string; document: LeafsetDocument }): Promise<SavedDocument>
  deleteDocument?(id: string): Promise<void>
}
```

Two adapters ship with the package:

```ts
import { createLocalStorage, createHttpStorage } from 'leafset'

const local = createLocalStorage({ prefix: 'my-app' })       // localStorage, images as data URLs
const http = createHttpStorage({                             // your API
  baseUrl: 'https://api.example.com/leafset',
  headers: () => ({ authorization: `Bearer ${token}` })
})
```

`examples/server` is a 90-line Express implementation of the HTTP contract, ready to run.

Already have an upload endpoint? Skip the adapter and use the callback:

```tsx
<Leafset onUploadImage={async file => ({ url: await myUpload(file) })} />
```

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

The playground ships a working TipTap integration behind the **Rich text** toggle in the header
(`demo/TipTapBlockEditor.tsx`), including the inline-style normalisation step a WYSIWYG needs.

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
| `renderBlockEditor` | `(ctx) => ReactNode` | – | Use your own editor for block markup |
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
| Escape | Clear selection |

## Theming

Override the CSS variables on `.leafset`:

```css
.leafset {
  --ls-accent: #1d4ed8;
  --ls-canvas: #f6f6f4;
  --ls-font: 'Inter', system-ui, sans-serif;
}
```

Full list at the top of `src/styles/leafset.css`.

## Local development

```bash
npm install
npm run dev          # playground on http://localhost:5173
npm test             # serializer, template engine, document operations
npm run build        # dist/leafset.js, .cjs, .css, .d.ts
```

Turn the bundled templates into files you can inspect:

```bash
npm run export:samples   # out/*.html
npm run pdf:samples      # out/*.pdf, rendered with your installed Chrome
```

## License

MIT
