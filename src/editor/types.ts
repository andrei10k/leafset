import type { CSSProperties, ReactNode, Ref } from 'react'
import type { Block, LeafsetDocument, PageSize, PageSizeName, TemplateData } from '../document'
import type { LeafsetStorage, SavedDocument, UploadedImage } from '../storage'

/**
 * A palette entry. The same shape is stored when a user saves a block to
 * their library, so it carries everything needed to recreate the block.
 */
export interface BlockDefinition {
  /** Stable id. Generated for saved blocks, authored for built-in ones. */
  id: string
  name: string
  category: string
  description?: string
  /** Markup for `html` blocks. May contain `{{merge}}` fields. */
  html?: string
  /** Renderer key. Defaults to `html`. */
  type?: string
  /** Handed to custom renderers and custom serializers. */
  data?: Record<string, unknown>
  /** Size used when the block is dropped. */
  defaultWidth?: number
  defaultHeight?: number
}

/** Where a document change came from, so hosts can debounce or batch. */
export type ChangeReason =
  | 'add-block'
  | 'update-block'
  | 'remove-block'
  | 'duplicate-block'
  | 'reorder-block'
  | 'lock-block'
  | 'add-page'
  | 'remove-page'
  | 'duplicate-page'
  | 'move-page'
  | 'page-size'
  | 'undo'
  | 'redo'
  | 'load'
  | 'external'

/** One event for every user action. Useful for autosave, audit logs, analytics. */
export type LeafsetAction =
  | { type: 'document.change'; reason: ChangeReason; document: LeafsetDocument }
  | { type: 'block.add'; block: Block; pageId: string; document: LeafsetDocument }
  | { type: 'block.update'; blockId: string; patch: Partial<Block>; document: LeafsetDocument }
  | { type: 'block.remove'; blockId: string; document: LeafsetDocument }
  | { type: 'block.duplicate'; blockId: string; copy: Block | null; document: LeafsetDocument }
  | { type: 'block.reorder'; blockId: string; where: 'front' | 'back'; document: LeafsetDocument }
  | { type: 'block.lock'; blockId: string; locked: boolean; document: LeafsetDocument }
  | { type: 'block.select'; blockId: string | null }
  | { type: 'block.save'; blockId: string; definition: BlockDefinition; document: LeafsetDocument }
  | { type: 'block.delete-saved'; definitionId: string }
  | { type: 'page.add'; pageId: string; index: number; document: LeafsetDocument }
  | { type: 'page.remove'; pageId: string; document: LeafsetDocument }
  | { type: 'page.duplicate'; pageId: string; copyId: string; document: LeafsetDocument }
  | { type: 'page.move'; from: number; to: number; document: LeafsetDocument }
  | { type: 'page.size'; pageSize: PageSize; document: LeafsetDocument }
  | { type: 'zoom.change'; zoom: number }
  | { type: 'image.add'; block: Block; image: UploadedImage; document: LeafsetDocument }
  | { type: 'print'; html: string; document: LeafsetDocument }
  | { type: 'export.html'; html: string; document: LeafsetDocument }
  | { type: 'export.json'; document: LeafsetDocument }
  | { type: 'storage.error'; operation: string; error: Error }

export interface Labels {
  blocks: string
  saved: string
  searchPlaceholder: string
  noResults: string
  emptyPage: string
  addPage: string
  pageLabel: (index: number, total: number) => string
  print: string
  exportHtml: string
  exportJson: string
  undo: string
  redo: string
  zoomIn: string
  zoomOut: string
  zoomFit: string
  pageSize: string
  inspector: string
  inspectorEmpty: string
  position: string
  size: string
  width: string
  height: string
  lock: string
  unlock: string
  duplicate: string
  remove: string
  bringFront: string
  sendBack: string
  editHtml: string
  apply: string
  saveBlock: string
  savedBlock: string
  savedEmpty: string
  newBlock: string
  blockName: string
  blockDeleted: string
  undoAction: string
  insertImage: string
  imageInserted: string
  uploadFailed: string
  saveFailed: string
  loading: string
  noStorage: string
  moveUp: string
  moveDown: string
  removeFromLibrary: string
}

export const defaultLabels: Labels = {
  blocks: 'Blocks',
  saved: 'Saved',
  searchPlaceholder: 'Search blocks',
  noResults: 'No blocks match that search.',
  emptyPage: 'Drag a block here',
  addPage: 'Add page',
  pageLabel: (index, total) => `Page ${index} of ${total}`,
  print: 'Print',
  exportHtml: 'HTML',
  exportJson: 'JSON',
  undo: 'Undo',
  redo: 'Redo',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomFit: 'Fit',
  pageSize: 'Page size',
  inspector: 'Block',
  inspectorEmpty: 'Select a block to edit its position, size and markup.',
  position: 'Position',
  size: 'Size',
  width: 'Width',
  height: 'Height',
  lock: 'Lock',
  unlock: 'Unlock',
  duplicate: 'Duplicate',
  remove: 'Delete',
  bringFront: 'Bring to front',
  sendBack: 'Send to back',
  editHtml: 'Markup',
  apply: 'Apply',
  saveBlock: 'Save to library',
  savedBlock: 'Saved to your library',
  savedEmpty: 'Blocks you save appear here.',
  newBlock: 'New block',
  blockName: 'Name',
  blockDeleted: 'Block deleted',
  undoAction: 'Undo',
  insertImage: 'Upload image',
  imageInserted: 'Image added',
  uploadFailed: 'Upload failed',
  saveFailed: 'Could not save',
  loading: 'Loading',
  noStorage: 'Connect a storage adapter to save blocks and images.',
  moveUp: 'Move up',
  moveDown: 'Move down',
  removeFromLibrary: 'Remove from library'
}

/**
 * Imperative handle, exposed through `ref`. Every mutation is also available
 * as a prop callback; this is a convenience for toolbars outside leafset.
 */
export interface LeafsetHandle {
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

/**
 * Design tokens. Anything left out keeps the default, so a theme can be as
 * small as `{ accent: '#1f3a5f' }`.
 */
export interface LeafsetTheme {
  canvas?: string
  panel?: string
  surface?: string
  ink?: string
  inkSoft?: string
  muted?: string
  line?: string
  lineStrong?: string
  accent?: string
  /** Text colour on top of `accent` (primary buttons). */
  accentInk?: string
  danger?: string
  radius?: string
  radiusSmall?: string
  font?: string
  mono?: string
}

/**
 * Context handed to `renderBlockEditor`. Mount a rich text editor here:
 * `onChange` while typing (live, no history), `onCommit` once when done
 * (one undo step), `onClose` to clear the selection.
 */
export interface BlockEditorContext {
  block: Block
  pageIndex: number
  onChange: (patch: Partial<Block>) => void
  onCommit: () => void
  onClose: () => void
}

export interface LeafsetProps {
  // ---------------------------------------------------------------- document
  /** Controlled document. Omit to let leafset own the state. */
  value?: LeafsetDocument
  /** Initial document when uncontrolled. Defaults to one empty Letter page. */
  defaultValue?: LeafsetDocument
  /** Fires on every change, including each frame of a drag. */
  onChange?: (document: LeafsetDocument) => void
  /** Fires when a gesture or edit is complete. Good place to autosave. */
  onDocumentCommit?: (document: LeafsetDocument) => void

  // ------------------------------------------------------------------ blocks
  /** Palette entries. */
  blocks?: BlockDefinition[]
  /** Render a block yourself. Return `undefined` to fall back to `html`. */
  renderBlock?: (block: Block, context: { pageIndex: number; pageCount: number }) => ReactNode
  /**
   * Replace the built-in markup textarea with your own editor (TipTap,
   * Lexical, TinyMCE). It occupies the inspector's markup section.
   */
  renderBlockEditor?: (context: BlockEditorContext) => ReactNode
  /** Values for `{{fields}}`, used by the canvas preview and by printing. */
  merge?: TemplateData
  /** Page sizes offered in the toolbar. Defaults to A4, Letter and Legal. */
  pageSizes?: PageSizeName[]

  // --------------------------------------------------------------- selection
  /** Controlled selection. */
  selection?: string | null
  /** Initial selection when uncontrolled. */
  defaultSelection?: string | null
  onSelectionChange?: (blockId: string | null) => void

  // -------------------------------------------------------------------- zoom
  /** Controlled zoom (1 = 100%). */
  zoom?: number
  defaultZoom?: number
  onZoomChange?: (zoom: number) => void

  // ----------------------------------------------------------------- storage
  /** Blocks, documents and image uploads. Every method is optional. */
  storage?: LeafsetStorage
  /** Controlled saved blocks. When set, `storage.listBlocks` is not called. */
  savedBlocks?: BlockDefinition[]
  onSavedBlocksChange?: (blocks: BlockDefinition[]) => void

  // ------------------------------------------------------------------- chrome
  readOnly?: boolean
  showPalette?: boolean
  showInspector?: boolean
  showToolbar?: boolean
  className?: string
  style?: CSSProperties
  /** Override the design tokens. Merged under `style`. */
  theme?: LeafsetTheme
  labels?: Partial<Labels>
  /** Used for exported file names and saved documents. */
  name?: string

  // ---------------------------------------------------------------- callbacks
  /** Every user action, in one stream. */
  onAction?: (action: LeafsetAction) => void
  onBlockAdd?: (block: Block, pageId: string, document: LeafsetDocument) => void
  onBlockUpdate?: (blockId: string, patch: Partial<Block>, document: LeafsetDocument) => void
  onBlockRemove?: (blockId: string, document: LeafsetDocument) => void
  onPageAdd?: (pageId: string, index: number, document: LeafsetDocument) => void
  onPageRemove?: (pageId: string, document: LeafsetDocument) => void
  /** Called after `storage.saveBlock` succeeded. */
  onBlockSaved?: (definition: BlockDefinition) => void
  onBlockDeleted?: (definitionId: string) => void
  onImageAdded?: (block: Block, image: UploadedImage, document: LeafsetDocument) => void
  /** Override printing. Default prints the exported HTML. */
  onPrint?: (html: string, document: LeafsetDocument) => void
  /** Override the HTML export. Default downloads `{name}.html`. */
  onExportHtml?: (html: string, document: LeafsetDocument) => void
  /** Override the JSON export. Default downloads `{name}.json`. */
  onExportJson?: (document: LeafsetDocument) => void
  /** Override image upload entirely. Receives the picked file, returns a URL. */
  onUploadImage?: (file: File) => Promise<UploadedImage>
  /** Any storage or upload failure, after the built-in toast. */
  onError?: (error: Error, operation: string) => void
  /** Return `false` to prevent a block from being added. */
  canAddBlock?: (definition: BlockDefinition, pageId: string) => boolean
}

export type LeafsetRef = Ref<LeafsetHandle>
