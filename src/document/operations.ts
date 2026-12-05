import type { Block, LeafsetDocument, Page, PageSize } from './types'
import { resolvePageSize } from './page-size'

let counter = 0

export const uid = (prefix = 'b'): string => {
  counter += 1
  return `${prefix}_${Date.now().toString(36).slice(-4)}${counter.toString(36)}${Math.random()
    .toString(36)
    .slice(2, 5)}`
}

export const cloneDocument = (document: LeafsetDocument): LeafsetDocument =>
  JSON.parse(JSON.stringify(document)) as LeafsetDocument

export function createPage(blocks: Block[] = []): Page {
  return { id: uid('p'), blocks }
}

export function createDocument(pageSize: PageSize = 'letter'): LeafsetDocument {
  return { pageSize, pages: [createPage()], meta: { title: 'Untitled document' } }
}

export function findBlock(
  document: LeafsetDocument,
  blockId: string
): { page: Page; block: Block; pageIndex: number; blockIndex: number } | null {
  for (let pageIndex = 0; pageIndex < document.pages.length; pageIndex++) {
    const page = document.pages[pageIndex] as Page
    const blockIndex = page.blocks.findIndex(candidate => candidate.id === blockId)
    if (blockIndex !== -1) {
      return { page, block: page.blocks[blockIndex] as Block, pageIndex, blockIndex }
    }
  }
  return null
}

const withPage = (document: LeafsetDocument, pageIndex: number, page: Page): LeafsetDocument => ({
  ...document,
  pages: document.pages.map((candidate, index) => (index === pageIndex ? page : candidate))
})

export function addBlock(document: LeafsetDocument, pageId: string, block: Block): LeafsetDocument {
  return {
    ...document,
    pages: document.pages.map(page =>
      page.id === pageId ? { ...page, blocks: [...page.blocks, block] } : page
    )
  }
}

export function updateBlock(
  document: LeafsetDocument,
  blockId: string,
  patch: Partial<Block>
): LeafsetDocument {
  let touched = false
  const pages = document.pages.map(page => {
    if (!page.blocks.some(block => block.id === blockId)) return page
    touched = true
    return {
      ...page,
      blocks: page.blocks.map(block =>
        block.id === blockId ? { ...block, ...patch, id: block.id } : block
      )
    }
  })
  return touched ? { ...document, pages } : document
}

export function removeBlock(document: LeafsetDocument, blockId: string): LeafsetDocument {
  return {
    ...document,
    pages: document.pages.map(page =>
      page.blocks.some(block => block.id === blockId)
        ? { ...page, blocks: page.blocks.filter(block => block.id !== blockId) }
        : page
    )
  }
}

export function duplicateBlock(
  document: LeafsetDocument,
  blockId: string,
  offset = 12
): { document: LeafsetDocument; block: Block | null } {
  const found = findBlock(document, blockId)
  if (!found) return { document, block: null }
  const copy: Block = { ...found.block, id: uid('b'), x: found.block.x + offset, y: found.block.y + offset }
  return { document: addBlock(document, found.page.id, copy), block: copy }
}

/** `front` puts the block on top of overlapping blocks, `back` below them. */
export function reorderBlock(
  document: LeafsetDocument,
  blockId: string,
  where: 'front' | 'back'
): LeafsetDocument {
  const found = findBlock(document, blockId)
  if (!found) return document
  const { block } = found
  const rest = found.page.blocks.filter(candidate => candidate.id !== blockId)
  const blocks = where === 'front' ? [...rest, block] : [block, ...rest]
  return withPage(document, found.pageIndex, { ...found.page, blocks })
}

export function moveBlockToPage(
  document: LeafsetDocument,
  blockId: string,
  pageId: string
): LeafsetDocument {
  const found = findBlock(document, blockId)
  if (!found) return document
  const withoutBlock = removeBlock(document, blockId)
  return addBlock(withoutBlock, pageId, found.block)
}

export function addPage(document: LeafsetDocument, at?: number, page = createPage()): LeafsetDocument {
  const index = at === undefined ? document.pages.length : Math.max(0, Math.min(at, document.pages.length))
  const pages = [...document.pages]
  pages.splice(index, 0, page)
  return { ...document, pages }
}

export function removePage(document: LeafsetDocument, pageId: string): LeafsetDocument {
  if (document.pages.length <= 1) return document
  return { ...document, pages: document.pages.filter(page => page.id !== pageId) }
}

export function duplicatePage(document: LeafsetDocument, pageId: string): LeafsetDocument {
  const index = document.pages.findIndex(page => page.id === pageId)
  if (index === -1) return document
  const source = document.pages[index] as Page
  const copy: Page = {
    id: uid('p'),
    blocks: source.blocks.map(block => ({ ...block, id: uid('b') }))
  }
  return addPage(document, index + 1, copy)
}

export function movePage(document: LeafsetDocument, from: number, to: number): LeafsetDocument {
  if (from === to || from < 0 || to < 0 || from >= document.pages.length) return document
  const pages = [...document.pages]
  const [page] = pages.splice(from, 1)
  if (!page) return document
  pages.splice(Math.min(to, pages.length), 0, page)
  return { ...document, pages }
}

/** Changing the page size keeps block coordinates; clamp if you need them inside. */
export function setPageSize(document: LeafsetDocument, pageSize: PageSize): LeafsetDocument {
  return { ...document, pageSize }
}

/** Keeps every block inside the page box. */
export function clampBlocks(document: LeafsetDocument): LeafsetDocument {
  const size = resolvePageSize(document.pageSize)
  return {
    ...document,
    pages: document.pages.map(page => ({
      ...page,
      blocks: page.blocks.map(block => {
        const width = block.width ?? 0
        const height = block.height ?? 0
        return {
          ...block,
          x: Math.max(0, Math.min(block.x, Math.max(0, size.widthPx - width))),
          y: Math.max(0, Math.min(block.y, Math.max(0, size.heightPx - height)))
        }
      })
    }))
  }
}
