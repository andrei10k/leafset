import { describe, expect, it } from 'vitest'
import { serializeDocument, serializeBlock } from '../src/document/serialize'
import { resolvePageSize } from '../src/document/page-size'
import type { LeafsetDocument } from '../src/document/types'

const document_: LeafsetDocument = {
  pageSize: 'letter',
  meta: { title: 'Invoice 14' },
  pages: [
    {
      id: 'p1',
      blocks: [
        { id: 'a', html: '<h1>Hello {{client}}</h1>', x: 56, y: 48, width: 300, height: 40 },
        { id: 'b', html: '<p>hidden</p>', x: 0, y: 0, hidden: true }
      ]
    },
    { id: 'p2', blocks: [{ id: 'c', html: '<p>Page {{page}} of {{pages}}</p>', x: 10, y: 20 }] }
  ]
}

describe('serializeDocument', () => {
  it('emits a standalone document with page rules', () => {
    const html = serializeDocument(document_, { merge: { client: 'Avery' } })
    expect(html.startsWith('<!doctype html>')).toBe(true)
    expect(html).toContain('<title>Invoice 14</title>')
    expect(html).toContain('@page { size: 215.9mm 279.4mm; margin: 0; }')
    expect(html).toContain('class="leafset-page"')
    expect(html.match(/leafset-page"/g)).toHaveLength(2)
  })

  it('positions blocks with left and top, never transforms', () => {
    const html = serializeDocument(document_)
    expect(html).toContain('style="left:56px;top:48px;width:300px;height:40px"')
    expect(html).not.toContain('transform')
  })

  it('resolves merge fields and page tokens', () => {
    const html = serializeDocument(document_, { merge: { client: 'Avery' } })
    expect(html).toContain('<h1>Hello Avery</h1>')
    expect(html).toContain('<p>Page 2 of 2</p>')
  })

  it('skips hidden blocks', () => {
    expect(serializeDocument(document_)).not.toContain('<p>hidden</p>')
  })

  it('contains no editor chrome', () => {
    const html = serializeDocument(document_)
    expect(html).not.toContain('react-')
    expect(html).not.toContain('resize')
    expect(html).not.toContain('role="Drop"')
    expect(html).not.toContain('___')
  })

  it('escapes the title', () => {
    const html = serializeDocument({ ...document_, meta: { title: '<script>' } })
    expect(html).toContain('<title>&lt;script&gt;</title>')
  })

  it('accepts a page size override', () => {
    const html = serializeDocument(document_, { pageSize: 'a4' })
    expect(html).toContain('@page { size: 210mm 297mm; margin: 0; }')
  })

  it('lets a host serialize custom block types', () => {
    const html = serializeDocument(
      {
        pageSize: 'a4',
        pages: [{ id: 'p', blocks: [{ id: 'x', type: 'chart', x: 1, y: 2 }] }]
      },
      {
        serializeBlock: block => (block.type === 'chart' ? '<canvas></canvas>' : null)
      }
    )
    expect(html).toContain('<canvas></canvas>')
  })

  it('drops blocks with no markup', () => {
    const html = serializeDocument({
      pageSize: 'a4',
      pages: [{ id: 'p', blocks: [{ id: 'x', html: '   ', x: 1, y: 2 }] }]
    })
    expect(html).not.toContain('class="leafset-block"')
  })
})

describe('serializeBlock', () => {
  it('numbers with at most two decimals', () => {
    const html = serializeBlock(
      { id: 'a', html: '<p>x</p>', x: 10.123456, y: 4.5, width: 100.98765 },
      {
        pageIndex: 0,
        pageCount: 1,
        pageSize: resolvePageSize('letter'),
        merge: {}
      }
    )
    expect(html).toContain('left:10.12px;top:4.5px;width:100.99px')
  })
})
