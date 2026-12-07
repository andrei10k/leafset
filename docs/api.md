# API

Everything leafset exports, with types and defaults. Import from `leafset`.

```ts
import {
  Leafset,                    // component
  serializeDocument,          // document -> standalone HTML
  renderTemplate,             // {{fields}} -> HTML
  printHtml, openHtmlPreview, downloadFile,
  createLocalStorage, createHttpStorage,
  blocks, templates,          // built-in palettes and example documents
  createDocument, createPage, uid,
  PAGE_SIZES, resolvePageSize, mmToPx, pxToMm
} from '@andrei10k/leafset'
```

## `<Leafset />`

### Document

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `LeafsetDocument` | – | Controlled document. Omit to let leafset own the state. |
| `defaultValue` | `LeafsetDocument` | one empty Letter page | Initial document when uncontrolled. |
| `onChange` | `(document: LeafsetDocument) => void` | – | Fires on every change, including each frame of a drag. |
| `onDocumentCommit` | `(document: LeafsetDocument) => void` | – | Fires when a gesture or edit completes. Use it for autosave. |

### Palette and rendering

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `blocks` | `BlockDefinition[]` | `[]` | Palette entries. `blocks` from the package is the built-in set. |
| `renderBlock` | `(block: Block, ctx: { pageIndex: number; pageCount: number }) => ReactNode` | – | Custom renderer per `block.type`. Return `undefined` to fall back to `block.html`. |
| `renderBlockEditor` | `(ctx: BlockEditorContext) => ReactNode` | – | Replaces the inspector markup textarea with your own editor. |
| `merge` | `Record<string, unknown>` | `{}` | Values for `{{fields}}`, applied to the canvas and to printing. |
| `pageSizes` | `PageSizeName[]` | `['a4','letter','legal']` | Sizes offered in the toolbar. |
| `canAddBlock` | `(definition: BlockDefinition, pageId: string) => boolean` | – | Return `false` to block the add. |

### Selection and zoom

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `selection` | `string \| null` | – | Controlled selection (block id). |
| `defaultSelection` | `string \| null` | `null` | Initial selection when uncontrolled. |
| `onSelectionChange` | `(blockId: string \| null) => void` | – | Fires when the selection changes. |
| `zoom` | `number` | auto-fit | Controlled zoom, `1` is 100%. |
| `defaultZoom` | `number` | `1` | Initial zoom when uncontrolled. |
| `onZoomChange` | `(zoom: number) => void` | – | Fires when the zoom changes. |

### Storage

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `storage` | `LeafsetStorage` | – | Blocks, uploads and documents. Every method is optional. |
| `savedBlocks` | `BlockDefinition[]` | – | Controlled saved blocks. When set, `storage.listBlocks` is not called. |
| `onSavedBlocksChange` | `(blocks: BlockDefinition[]) => void` | – | Fires after a block is saved or removed. |
| `onUploadImage` | `(file: File) => Promise<{ url: string }>` | – | Replaces `storage.uploadImage` and the data-URL fallback. |

### Chrome

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `false` | No palette, no drag, no inspector actions. |
| `showPalette` | `boolean` | `true` | |
| `showInspector` | `boolean` | `true` | |
| `showToolbar` | `boolean` | `true` | |
| `labels` | `Partial<Labels>` | English | Every visible string, including `pageLabel(index, total)`. |
| `name` | `string` | `'document'` | File name for exports and saved documents. |
| `className` | `string` | – | Added to the root `.leafset` element. |
| `style` | `CSSProperties` | – | Inline styles on the root element, applied after `theme`. |
| `theme` | `LeafsetTheme` | – | Design tokens, mapped to CSS variables. See below. |

### Callbacks

| Prop | Type | Description |
| --- | --- | --- |
| `onAction` | `(action: LeafsetAction) => void` | One stream for every user action. |
| `onBlockAdd` | `(block, pageId, document) => void` | |
| `onBlockUpdate` | `(blockId, patch, document) => void` | After a drag, resize or inspector edit. |
| `onBlockRemove` | `(blockId, document) => void` | |
| `onPageAdd` | `(pageId, index, document) => void` | |
| `onPageRemove` | `(pageId, document) => void` | |
| `onBlockSaved` | `(definition) => void` | After `storage.saveBlock` resolved. |
| `onBlockDeleted` | `(definitionId) => void` | |
| `onImageAdded` | `(block, image, document) => void` | |
| `onPrint` | `(html, document) => void` | Replaces the built-in print. |
| `onExportHtml` | `(html, document) => void` | Replaces the built-in download. |
| `onExportJson` | `(document) => void` | Replaces the built-in download. |
| `onError` | `(error: Error, operation: string) => void` | Storage and upload failures, after the built-in toast. |

`operation` is one of `listBlocks`, `saveBlock`, `deleteBlock`, `uploadImage`, `saveDocument`.

### `LeafsetAction`

```ts
type LeafsetAction =
  | { type: 'document.change'; reason: ChangeReason; document }
  | { type: 'block.add'; block; pageId; document }
  | { type: 'block.update'; blockId; patch; document }
  | { type: 'block.remove'; blockId; document }
  | { type: 'block.duplicate'; blockId; copy; document }
  | { type: 'block.reorder'; blockId; where: 'front' | 'back'; document }
  | { type: 'block.lock'; blockId; locked; document }
  | { type: 'block.select'; blockId: string | null }
  | { type: 'block.save'; blockId; definition; document }
  | { type: 'block.delete-saved'; definitionId }
  | { type: 'page.add'; pageId; index; document }
  | { type: 'page.remove'; pageId; document }
  | { type: 'page.duplicate'; pageId; copyId; document }
  | { type: 'page.move'; from; to; document }
  | { type: 'page.size'; pageSize; document }
  | { type: 'zoom.change'; zoom }
  | { type: 'image.add'; block; image; document }
  | { type: 'print'; html; document }
  | { type: 'export.html'; html; document }
  | { type: 'export.json'; document }
  | { type: 'storage.error'; operation; error }

type ChangeReason =
  | 'add-block' | 'update-block' | 'remove-block' | 'duplicate-block'
  | 'reorder-block' | 'lock-block' | 'add-page' | 'remove-page'
  | 'duplicate-page' | 'move-page' | 'page-size' | 'undo' | 'redo'
  | 'load' | 'external'
```

### `LeafsetHandle`

```ts
interface LeafsetHandle {
  getDocument(): LeafsetDocument
  getHtml(options?: { title?: string; merge?: TemplateData }): string
  setDocument(document: LeafsetDocument): void
  print(options?: { title?: string }): void
  exportHtml(filename?: string): void
  exportJson(filename?: string): void
  addBlock(definition: BlockDefinition, target?: { pageId?: string; x?: number; y?: number }): void
  removeBlock(blockId: string): void
  select(blockId: string | null): void
  insertImage(file: File): Promise<void>
  undo(): void
  redo(): void
  saveDocument(name?: string): Promise<SavedDocument | null>
}
```

## Functions

| Function | Signature | |
| --- | --- | --- |
| `serializeDocument` | `(document, options?) => string` | Standalone HTML. Options: `merge`, `pageSize`, `title`, `lang`, `css`, `serializeBlock`. |
| `renderTemplate` | `(template, data) => string` | The merge engine used by the serializer. |
| `collectFields` | `(template) => string[]` | Every field and section name a template uses. |
| `printHtml` | `(html, { title?, onDone? }) => Promise<void>` | Prints through a hidden iframe. |
| `openHtmlPreview` | `(html) => void` | Opens the export in a new tab. |
| `downloadFile` | `(name, contents, type?) => void` | |
| `createDocument` | `(pageSize?) => LeafsetDocument` | |
| `createPage` | `(blocks?) => Page` | |
| `uid` | `(prefix?) => string` | Collision-safe id. |
| `resolvePageSize` | `(size) => { widthMm, heightMm, widthPx, heightPx, name }` | |
| `mmToPx` / `pxToMm` | `(value) => number` | 96dpi. |
| `snapBox` | `(box, others, page, threshold?) => { x, y, guides }` | Snapping used by the canvas. |

Document operations (`addBlock`, `updateBlock`, `removeBlock`, `duplicateBlock`, `reorderBlock`,
`moveBlockToPage`, `addPage`, `removePage`, `duplicatePage`, `movePage`, `setPageSize`,
`clampBlocks`, `findBlock`, `cloneDocument`) are pure functions exported from `leafset`.
They all return a new document.

## Storage contract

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

`createHttpStorage({ baseUrl, headers?, credentials?, paths?, fetchImpl? })` speaks this REST
contract:

```
GET    {base}/blocks            -> BlockDefinition[]
POST   {base}/blocks            <- BlockDefinition -> BlockDefinition
DELETE {base}/blocks/:id
POST   {base}/uploads           <- raw file body -> { url }
GET    {base}/documents         -> SavedDocument[]
POST   {base}/documents         <- { id?, name, document } -> SavedDocument
DELETE {base}/documents/:id
```

Server expectations, in short:

- Ids are generated in the browser. `POST` is an upsert keyed on `id`.
- `POST` must answer with the stored object; the editor uses the response, not the request.
- Deletes answer `204`. Any non-2xx becomes `onError(error, operation)` plus a `storage.error`
  action.
- Uploads: one raw body, mime type in `content-type`, file name in `x-filename`, answer
  `{ url, width?, height? }` with an absolute URL.
- `headers` is a function read on every request, so a token you refresh elsewhere is picked up.
  `fetchImpl` swaps the transport (ky, a fetch polyfill, a wrapper around your own client) and is
  the place to retry a `401`. Relative `baseUrl` values are resolved against the page, so
  same-origin proxies work.

Which methods light up which UI:

| Method | UI |
| --- | --- |
| `listBlocks` | Saved tab in the palette |
| `saveBlock` | Save to library |
| `deleteBlock` | Bin icon on a saved block |
| `uploadImage` | Upload image sends the file to you; without it the file is inlined as a data URL |
| `saveDocument` | `ref.saveDocument()` only |
| `listDocuments` / `deleteDocument` | Not used by the component; wire them yourself |

`storage` is compared by identity, so build the adapter once (module scope or `useMemo`). A new
object on each render refetches the saved blocks each time. `listBlocks` failures are reported
through `onError` and the `storage.error` action, but stay silent in the UI: a backend that is
down should not shout at the user on load.

Not in the contract: pagination, tenancy, conflict handling, retries, orphan image cleanup, and a
document list UI. The [README](../README.md#connect-your-backend) explains each and the escape
hatches.

`createLocalStorage({ prefix?, maxImageBytes? })` keeps everything in `localStorage` and stores
images as data URLs.

## CSS variables

`theme` sets these on the root element; `style` is applied after it, so inline styles win.

| Variable | Default | Token |
| --- | --- | --- |
| `--ls-canvas` | `#ececeb` | `canvas` |
| `--ls-panel` | `#ffffff` | `panel` |
| `--ls-surface` | `#f7f7f5` | `surface` |
| `--ls-ink` | `#16181a` | `ink` |
| `--ls-ink-2` | `#3a3e42` | `inkSoft` |
| `--ls-muted` | `#6e7378` | `muted` |
| `--ls-line` | `#e4e5e4` | `line` |
| `--ls-line-strong` | `#c7c9c8` | `lineStrong` |
| `--ls-accent` | `#16181a` | `accent` |
| `--ls-accent-ink` | `#ffffff` | `accentInk` |
| `--ls-danger` | `#b3261e` | `danger` |
| `--ls-radius` / `--ls-radius-sm` | `6px` / `4px` | `radius` / `radiusSmall` |
| `--ls-font` / `--ls-mono` | system stacks | `font` / `mono` |

`themeToStyle(theme)` returns the same properties as a `CSSProperties` object, for markup
outside the editor that should share the theme.
