/**
 * The document model. Everything in leafset is plain data: no classes,
 * no DOM references, JSON round-trippable.
 *
 * Units: page size is declared in millimetres, block geometry in CSS pixels
 * (1px = 1/96in). Storing pixels keeps positions identical in the editor,
 * in exported HTML and in every PDF engine.
 */

export interface PageSizeMm {
  widthMm: number
  heightMm: number
}

export type PageSizeName = 'a3' | 'a4' | 'a5' | 'letter' | 'legal'

export type PageSize = PageSizeName | PageSizeMm

export interface Block {
  /** Unique inside the document. */
  id: string
  /** Renderer key. `html` (default) renders `html`; anything else needs `renderBlock`. */
  type?: string
  /** Inline-styled markup. Merge fields are resolved at render/print time. */
  html?: string
  /** Left edge, in px from the page edge. */
  x: number
  /** Top edge, in px from the page edge. */
  y: number
  /** Width in px. Omit to let the content decide. */
  width?: number
  /** Height in px. Omit to let the content decide. */
  height?: number
  /** Not rendered and not clickable. */
  locked?: boolean
  /** Kept in the document, skipped when rendering. */
  hidden?: boolean
  /** Anything your custom renderer needs. */
  data?: Record<string, unknown>
}

export interface Page {
  id: string
  blocks: Block[]
}

/**
 * A palette entry, and the shape stored when a user saves a block to their
 * library. It carries everything needed to recreate the block.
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

export interface DocumentMeta {
  title?: string
  [key: string]: unknown
}

export interface LeafsetDocument {
  pageSize: PageSize
  pages: Page[]
  meta?: DocumentMeta
}

export interface ResolvedPageSize {
  name: string
  widthMm: number
  heightMm: number
  widthPx: number
  heightPx: number
}
