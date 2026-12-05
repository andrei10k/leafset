import { describe, expect, it } from 'vitest'
import {
  addBlock,
  addPage,
  clampBlocks,
  createDocument,
  createPage,
  duplicateBlock,
  duplicatePage,
  findBlock,
  movePage,
  removeBlock,
  removePage,
  reorderBlock,
  updateBlock
} from '../src/document/operations'
import type { Block } from '../src/document/types'

const block = (id: string, overrides: Partial<Block> = {}): Block => ({
  id,
  html: `<p>${id}</p>`,
  x: 10,
  y: 20,
  width: 100,
  height: 40,
  ...overrides
})

describe('document operations', () => {
  it('creates a document with one empty page', () => {
    const doc = createDocument('a4')
    expect(doc.pageSize).toBe('a4')
    expect(doc.pages).toHaveLength(1)
    expect(doc.pages[0]?.blocks).toEqual([])
  })

  it('adds, updates and removes a block', () => {
    const doc = createDocument()
    const pageId = doc.pages[0]!.id
    const withBlock = addBlock(doc, pageId, block('a'))
    expect(withBlock.pages[0]?.blocks).toHaveLength(1)
    expect(findBlock(withBlock, 'a')?.block.html).toBe('<p>a</p>')

    const moved = updateBlock(withBlock, 'a', { x: 99 })
    expect(findBlock(moved, 'a')?.block.x).toBe(99)
    expect(findBlock(moved, 'a')?.block.id).toBe('a')

    const removed = removeBlock(moved, 'a')
    expect(removed.pages[0]?.blocks).toHaveLength(0)
  })

  it('duplicates a block with a new id and an offset', () => {
    const base = createDocument()
    const doc = addBlock(base, base.pages[0]!.id, block('a'))
    const result = duplicateBlock(doc, 'a')
    expect(result.block?.id).not.toBe('a')
    expect(result.block?.x).toBe(22)
    expect(result.document.pages[0]?.blocks).toHaveLength(2)
  })

  it('restacks blocks without losing any', () => {
    const pageId = 'page'
    const doc = { ...createDocument(), pages: [{ id: pageId, blocks: [block('a'), block('b')] }] }
    expect(reorderBlock(doc, 'a', 'front').pages[0]?.blocks.map(b => b.id)).toEqual(['b', 'a'])
    expect(reorderBlock(doc, 'a', 'back').pages[0]?.blocks.map(b => b.id)).toEqual(['a', 'b'])
  })

  it('duplicates a page with independent blocks', () => {
    const doc = { ...createDocument(), pages: [{ id: 'p1', blocks: [block('a')] }] }
    const next = duplicatePage(doc, 'p1')
    expect(next.pages).toHaveLength(2)
    const copy = next.pages[1]!
    expect(copy.id).not.toBe('p1')
    expect(copy.blocks[0]?.id).not.toBe('a')

    // Mutating the copy must not touch the original.
    const edited = updateBlock(next, copy.blocks[0]!.id, { x: 500 })
    expect(edited.pages[0]?.blocks[0]?.x).toBe(10)
    expect(edited.pages[1]?.blocks[0]?.x).toBe(500)
  })

  it('keeps at least one page', () => {
    const doc = createDocument()
    expect(removePage(doc, doc.pages[0]!.id).pages).toHaveLength(1)
    expect(addPage(doc).pages).toHaveLength(2)
  })

  it('moves pages', () => {
    const doc = {
      ...createDocument(),
      pages: [createPage(), createPage(), createPage()]
    }
    const ids = doc.pages.map(page => page.id)
    const next = movePage(doc, 0, 2)
    expect(next.pages.map(page => page.id)).toEqual([ids[1], ids[2], ids[0]])
  })

  it('clamps blocks inside the page', () => {
    const doc = {
      ...createDocument('letter'),
      pages: [{ id: 'p', blocks: [block('a', { x: 5000, y: -20, width: 100, height: 40 })] }]
    }
    const next = clampBlocks(doc)
    expect(next.pages[0]?.blocks[0]?.x).toBe(716)
    expect(next.pages[0]?.blocks[0]?.y).toBe(0)
  })
})
