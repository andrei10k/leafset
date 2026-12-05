# Authoring blocks

A block is a definition plus a piece of markup. You can add blocks in code, or build and save
them inside the editor.

## In the app

1. **New block** in the palette footer adds an empty block, selected.
2. **Name** in the inspector names it. That name is what the library will store.
3. **Markup** in the inspector: write or paste the HTML, then **Apply**.
4. **Save to library** (bookmark in the floating toolbar, or the inspector button). It shows up
   under **Saved**, grouped by category. The button turns into a filled bookmark and stops
   accepting clicks until the block changes again, so you always know where you stand.
5. To remove it, hover the entry in the Saved tab and press the bin icon.

To fork an existing block instead: place it, duplicate it (`Cmd/Ctrl + D`), edit the markup,
rename it, save.

The same fields are available through the API: `onSelectionChange` tells you which block is
selected, `ref.getDocument()` returns the document, and `setDocument(updateBlock(doc, id, { html }))`
applies a change.

## Bring your own WYSIWYG

`renderBlockEditor` replaces the inspector's markup textarea with your editor. You get the block,
a live `onChange` (no history entry), `onCommit` (one undo step for the whole edit) and `onClose`.

A complete, runnable TipTap integration lives in the playground:

- `demo/TipTapBlockEditor.tsx`: the editor component, with a document-sized toolbar.
- `demo/inlineProse.ts`: the normalisation step described below.

StarterKit alone already registers bold, italic, underline, strike, inline code, code block,
blockquote, headings 1-6, bullet and ordered lists, links, horizontal rules and undo/redo.
The demo adds four small extensions for typography and media:

| Package | Adds |
| --- | --- |
| `@tiptap/extension-text-style` | `TextStyle`, `FontFamily`, `FontSize`, `Color` |
| `@tiptap/extension-text-align` | left / centre / right / justify |
| `@tiptap/extension-highlight` | background highlight |
| `@tiptap/extension-image` | inline images |

Tables need `@tiptap/extension-table` plus its row, cell and header parts; they are not in the
demo because a document table is better built as a leafset block (see below).

```tsx
<Leafset
  blocks={blocks}
  renderBlockEditor={context => <TipTapBlockEditor key={context.block.id} {...context} />}
/>
```

Swap TipTap for Lexical, TinyMCE, Quill or a plain `<textarea>`; leafset never imports it.

### Normalise the output

Rich text editors emit semantic HTML (`<p>`, `<strong>`, `<h2>`). leafset exports blocks exactly
as stored, with no stylesheet, so unstyled markup arrives in the PDF as browser defaults. Put the
styling back before it reaches the document:

```ts
onUpdate: ({ editor }) => onChange({ html: inlineProse(editor.getHTML()) })
```

`demo/inlineProse.ts` does that for prose tags. For a real stylesheet use `juice`:

```ts
import juice from 'juice'
onChange({ html: juice.inlineContent(editor.getHTML(), proseCss) })
```

Or keep semantic HTML and pass the CSS at export time:

```ts
serializeDocument(document, { merge, css: proseCss })
```

### What a rich text editor cannot keep

A schema-based editor re-parses the markup. Flex rows, absolutely positioned insides, tables
built from divs: all of it collapses into the nearest supported node. Use the rich text editor
for prose blocks (paragraphs, headings, lists). For tables, pricing boxes and letterheads, keep
the structured markup and edit the fields through `block.data` with your own controls.

## In code

```ts
interface BlockDefinition {
  id: string                 // stable, also used for saved blocks
  name: string               // shown in the palette
  category: string           // palette group
  description?: string
  html?: string              // the markup, may contain {{fields}}
  type?: string              // 'html' by default
  data?: Record<string, unknown>
  defaultWidth?: number      // px, used when dropped
  defaultHeight?: number
}
```

```ts
export const quoteHeader: BlockDefinition = {
  id: 'quote-header',
  name: 'Quote header',
  category: 'Header',
  defaultWidth: 704,
  defaultHeight: 96,
  html: `
    <div style="font-family:Georgia,serif;color:#1b1917">
      <div style="font-size:22px">{{company-name}}</div>
      <div style="height:1px;background:#e3ded6;margin-top:14px"></div>
    </div>`
}
```

## Rules

1. **Inline every style.** The exported HTML has no stylesheet and no classes you can rely on.
   Use a `style` attribute on each element.
2. **No scripts, no external CSS.** Renderers may sandbox them away, and they break email.
3. **Set `defaultWidth`.** A block dropped without a width shrinks to its content and looks broken.
   Match the page: a Letter page is 816px wide, so 704px with 56px margins.
4. **Height is optional.** Fixed heights clip; leave them out for text you might grow.
5. **Percent heights need a sized parent.** The block box is sized when `defaultHeight` is set,
   so `height: 100%` works there.
6. **Use tabular numbers for money.** `font-variant-numeric: tabular-nums` keeps columns aligned.
7. **Web-safe fonts.** System UI stacks, Georgia, Times. Custom fonts must be embedded by you.

## Merge fields

```html
<div style="font-size:12px">{{client-company}}</div>

{{#items}}
  <tr><td>{{description}}</td><td>{{amount}}</td></tr>
{{/items}}
```

Fields resolve against the current item first, then the root data. Unknown fields stay visible
on purpose, so a missing value is obvious instead of silently blank.

## Thumbnails

The palette renders your markup scaled down. Keep the top-left of the block representative:
that is what people see when choosing.

## Saving your own

Users can save any placed block to their library from the selection toolbar. That stores the
same `BlockDefinition` shape through `storage.saveBlock`, so saved blocks and bundled blocks
are interchangeable:

```ts
const definition = {
  id: uid('saved'),
  name: 'Our letterhead',
  category: 'Header',
  html: block.html,
  defaultWidth: block.width,
  defaultHeight: block.height
}
```

## Templates

A template is just a document plus sample data:

```ts
interface LeafsetTemplate {
  id: string
  name: string
  description?: string
  document: LeafsetDocument
  data: TemplateData
}
```

Documents are snapshots: editing a block definition does not retroactively change templates
built before. Build templates from `presets/blocks` at author time (see
`src/presets/templates/invoice-studio.ts`) or store the JSON your users save.
