# Authoring blocks

A block is a definition plus a piece of markup. You can add blocks in code, or build and save
them inside the editor.

## In the app

1. **New block** in the palette footer adds an empty block, selected.
2. **Name** in the inspector names it. That name is what the library will store.
3. **Markup** in the inspector: write or paste the HTML, then **Apply**.
4. **Save to library** (bookmark in the floating toolbar, or the inspector button). It shows up
   under **Saved**, grouped by category.
5. To remove it, hover the entry in the Saved tab and press the bin icon.

To fork an existing block instead: place it, duplicate it (`Cmd/Ctrl + D`), edit the markup,
rename it, save.

The same fields are available through the API: `onSelectionChange` tells you which block is
selected, `ref.getDocument()` returns the document, and `setDocument(updateBlock(doc, id, { html }))`
applies a change.

## Bring your own WYSIWYG

`renderBlockEditor` replaces the inspector's markup textarea with your editor. You get the block,
a live `onChange` (no history entry), `onCommit` (one undo step for the whole edit) and `onClose`.

```tsx
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Leafset, type BlockEditorContext } from 'leafset'

function BlockEditor({ block, onChange, onCommit }: BlockEditorContext) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: block.html ?? '',
    onUpdate: ({ editor }) => onChange({ html: editor.getHTML() }),
    onBlur: () => onCommit()
  })

  return <EditorContent editor={editor} />
}

<Leafset blocks={blocks} renderBlockEditor={context => <BlockEditor {...context} />} />
```

Swap TipTap for Lexical, TinyMCE, Quill or a plain `<textarea>`; leafset never imports it. The
same prop works for non-HTML block types, which is how you would edit `block.data` of a custom
renderer.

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
