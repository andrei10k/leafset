/**
 * A tiny, dependency-free template renderer.
 *
 *   {{name}}            escaped value
 *   {{{name}}}          raw value
 *   {{#items}}…{{/items}}   repeat, once per array item
 *   {{^items}}…{{/items}}   render when the value is empty
 *
 * Values are looked up in the current item first, then in the root data.
 * A field that does not exist anywhere is left untouched, so an unresolved
 * `{{client-name}}` stays visible instead of silently becoming a blank.
 */

export type TemplateData = Record<string, unknown>

type Node =
  | { kind: 'text'; value: string }
  | { kind: 'field'; name: string; raw: boolean }
  | { kind: 'section'; name: string; inverted: boolean; children: Node[] }

const TOKEN = /\{\{\{\s*([\w.@-]+)\s*\}\}\}|\{\{\s*([#^/])?\s*([\w.@-]+)\s*\}\}/g

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

export const escapeHtml = (value: unknown): string =>
  String(value).replace(/[&<>"']/g, char => ESCAPES[char] as string)

function parse(template: string): Node[] {
  const root: Node[] = []
  const stack: Array<{ children: Node[]; section: Extract<Node, { kind: 'section' }> }> = []
  let cursor = 0
  let current = root

  const push = (node: Node) => current.push(node)

  TOKEN.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = TOKEN.exec(template))) {
    if (match.index > cursor) {
      push({ kind: 'text', value: template.slice(cursor, match.index) })
    }
    cursor = match.index + match[0].length

    if (match[1]) {
      push({ kind: 'field', name: match[1], raw: true })
      continue
    }

    const sigil = match[2]
    const name = match[3] as string

    if (sigil === '#' || sigil === '^') {
      const section: Extract<Node, { kind: 'section' }> = {
        kind: 'section',
        name,
        inverted: sigil === '^',
        children: []
      }
      push(section)
      stack.push({ children: current, section })
      current = section.children
      continue
    }

    if (sigil === '/') {
      const open = stack[stack.length - 1]
      if (open && open.section.name === name) {
        stack.pop()
        current = open.children
      }
      continue
    }

    push({ kind: 'field', name, raw: false })
  }

  if (cursor < template.length) {
    current.push({ kind: 'text', value: template.slice(cursor) })
  }

  return root
}

interface Lookup {
  found: boolean
  value: unknown
}

function lookup(scopes: unknown[], path: string): Lookup {
  for (let i = scopes.length - 1; i >= 0; i--) {
    const scope = scopes[i]
    if (scope === null || typeof scope !== 'object') continue
    let value: unknown = scope
    let found = true
    for (const key of path.split('.')) {
      if (value !== null && typeof value === 'object' && key in (value as object)) {
        value = (value as Record<string, unknown>)[key]
      } else {
        found = false
        break
      }
    }
    if (found) return { found: true, value }
  }
  return { found: false, value: undefined }
}

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null || value === false) return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'string') return value.length === 0
  return false
}

function renderNodes(nodes: Node[], scopes: unknown[]): string {
  let out = ''
  for (const node of nodes) {
    if (node.kind === 'text') {
      out += node.value
      continue
    }
    if (node.kind === 'field') {
      const { found, value } = lookup(scopes, node.name)
      if (!found) {
        out += `{{${node.name}}}`
      } else if (value !== undefined && value !== null) {
        out += node.raw ? String(value) : escapeHtml(value)
      }
      continue
    }

    const { found, value } = lookup(scopes, node.name)
    const empty = !found || isEmpty(value)
    if (node.inverted) {
      if (empty) out += renderNodes(node.children, scopes)
      continue
    }
    if (empty) continue
    if (Array.isArray(value)) {
      for (const item of value) out += renderNodes(node.children, [...scopes, item])
    } else {
      out += renderNodes(node.children, [...scopes, value])
    }
  }
  return out
}

export function renderTemplate(template: string, data: TemplateData = {}): string {
  if (!template) return ''
  return renderNodes(parse(template), [data])
}

/** Every field and section name used by a template. Useful for building forms. */
export function collectFields(template: string): string[] {
  const names = new Set<string>()
  TOKEN.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = TOKEN.exec(template))) {
    names.add((match[1] || match[3]) as string)
  }
  return [...names]
}
