import { describe, expect, it } from 'vitest'
import { renderTemplate, collectFields, escapeHtml } from '../src/document/template'

describe('renderTemplate', () => {
  it('replaces fields and escapes values', () => {
    expect(renderTemplate('<p>{{name}}</p>', { name: 'A & B' })).toBe('<p>A &amp; B</p>')
  })

  it('keeps unknown fields visible', () => {
    expect(renderTemplate('<p>{{missing}}</p>', {})).toBe('<p>{{missing}}</p>')
  })

  it('renders empty for null and undefined values', () => {
    expect(renderTemplate('[{{a}}][{{b}}]', { a: null, b: undefined })).toBe('[][]')
  })

  it('supports raw values with triple braces', () => {
    expect(renderTemplate('{{{markup}}}', { markup: '<b>hi</b>' })).toBe('<b>hi</b>')
  })

  it('repeats sections over arrays', () => {
    const template = '{{#items}}<li>{{description}}</li>{{/items}}'
    const html = renderTemplate(template, {
      items: [{ description: 'Design' }, { description: 'Build' }]
    })
    expect(html).toBe('<li>Design</li><li>Build</li>')
  })

  it('falls back to the root scope inside a section', () => {
    const template = '{{#items}}{{name}}/{{company}}{{/items}}'
    const html = renderTemplate(template, {
      company: 'Northshore',
      items: [{ name: 'A' }, { name: 'B' }]
    })
    expect(html).toBe('A/NorthshoreB/Northshore')
  })

  it('renders inverted sections when the value is empty', () => {
    const template = '{{^items}}<p>Nothing</p>{{/items}}'
    expect(renderTemplate(template, { items: [] })).toBe('<p>Nothing</p>')
    expect(renderTemplate(template, { items: [1] })).toBe('')
  })

  it('handles nested sections', () => {
    const template =
      '{{#groups}}<h2>{{title}}</h2>{{#rows}}<p>{{label}}</p>{{/rows}}{{/groups}}'
    const html = renderTemplate(template, {
      groups: [
        { title: 'One', rows: [{ label: 'a' }, { label: 'b' }] },
        { title: 'Two', rows: [{ label: 'c' }] }
      ]
    })
    expect(html).toBe('<h2>One</h2><p>a</p><p>b</p><h2>Two</h2><p>c</p>')
  })

  it('resolves dotted paths', () => {
    expect(renderTemplate('{{client.name}}', { client: { name: 'Avery' } })).toBe('Avery')
  })

  it('leaves a mismatched closing tag inert', () => {
    expect(renderTemplate('{{#a}}x{{/b}}y', { a: [1] })).toBe('xy')
  })
})

describe('collectFields', () => {
  it('lists fields and section names once', () => {
    const fields = collectFields('{{a}} {{#items}}{{b}}{{/items}}{{a}}')
    expect(fields.sort()).toEqual(['a', 'b', 'items'])
  })
})

describe('escapeHtml', () => {
  it('escapes the five html characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'
    )
  })
})
