import { EditorContent, useEditor, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Color, FontFamily, FontSize, TextStyle } from '@tiptap/extension-text-style'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import Image from '@tiptap/extension-image'
import type { BlockEditorContext } from '../src'
import { inlineProse } from './inlineProse'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  BulletList,
  Code,
  Eraser,
  Italic,
  Link,
  OrderedList,
  Picture,
  Rule,
  Strike,
  Underline,
  Undo
} from './icons'

/**
 * A working `renderBlockEditor` implementation with a document-sized toolbar.
 * TipTap is a demo dependency only: leafset never imports it.
 */
export function TipTapBlockEditor({ block, onChange, onCommit }: BlockEditorContext) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      TextStyle,
      FontFamily,
      FontSize,
      Color,
      Highlight.configure({ multicolor: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Image
    ],
    content: block.html ?? '',
    editorProps: { attributes: { class: 'tiptap-content', spellcheck: 'false' } },
    onUpdate: ({ editor }) => onChange({ html: inlineProse(editor.getHTML()) }),
    onBlur: () => onCommit()
  })

  if (!editor) return null

  return (
    <div className="tiptap-shell">
      <div className="tiptap-toolbar" role="toolbar" aria-label="Formatting">
        <div className="tiptap-group">
          <select
            aria-label="Block type"
            value={blockType(editor)}
            onChange={event => setBlockType(editor, event.target.value)}
          >
            <option value="paragraph">Body</option>
            <option value="h1">Title</option>
            <option value="h2">Heading</option>
            <option value="h3">Subheading</option>
            <option value="blockquote">Quote</option>
            <option value="codeBlock">Code</option>
          </select>
        </div>

        <div className="tiptap-group">
          <Tool active={editor.isActive('bold')} title="Bold" onClick={() => editor.chain().focus().toggleBold().run()}>
            <Bold />
          </Tool>
          <Tool active={editor.isActive('italic')} title="Italic" onClick={() => editor.chain().focus().toggleItalic().run()}>
            <Italic />
          </Tool>
          <Tool
            active={editor.isActive('underline')}
            title="Underline"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <Underline />
          </Tool>
          <Tool
            active={editor.isActive('strike')}
            title="Strikethrough"
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strike />
          </Tool>
          <Tool active={editor.isActive('code')} title="Inline code" onClick={() => editor.chain().focus().toggleCode().run()}>
            <Code />
          </Tool>
        </div>

        <div className="tiptap-group">
          <Tool
            active={editor.isActive('bulletList')}
            title="Bullet list"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <BulletList />
          </Tool>
          <Tool
            active={editor.isActive('orderedList')}
            title="Numbered list"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <OrderedList />
          </Tool>
          <Tool
            active={editor.isActive('link')}
            title="Link"
            onClick={() => {
              const href = window.prompt('Link URL', editor.getAttributes('link').href ?? '')
              if (href === null) return
              const chain = editor.chain().focus()
              if (href === '') chain.unsetLink().run()
              else chain.setLink({ href }).run()
            }}
          >
            <Link />
          </Tool>
          <Tool title="Divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
            <Rule />
          </Tool>
          <Tool
            title="Image from URL"
            onClick={() => {
              const src = window.prompt('Image URL')
              if (src) editor.chain().focus().setImage({ src }).run()
            }}
          >
            <Picture />
          </Tool>
        </div>

        <div className="tiptap-group">
          <select
            aria-label="Font family"
            value={editor.getAttributes('textStyle').fontFamily ?? ''}
            onChange={event => {
              const family = event.target.value
              const chain = editor.chain().focus()
              if (family) chain.setFontFamily(family).run()
              else chain.unsetFontFamily().run()
            }}
          >
            <option value="">Font</option>
            <option value="Arial, Helvetica, sans-serif">Arial</option>
            <option value="Helvetica, Arial, sans-serif">Helvetica</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="'Times New Roman', serif">Times</option>
            <option value="Verdana, sans-serif">Verdana</option>
            <option value="'Courier New', monospace">Courier</option>
          </select>

          <select
            aria-label="Font size"
            value={editor.getAttributes('textStyle').fontSize ?? ''}
            onChange={event => {
              const size = event.target.value
              const chain = editor.chain().focus()
              if (size) chain.setFontSize(size).run()
              else chain.unsetFontSize().run()
            }}
          >
            <option value="">Size</option>
            {[
              '10px',
              '11px',
              '12px',
              '13px',
              '14px',
              '16px',
              '18px',
              '20px',
              '24px',
              '28px',
              '32px'
            ].map(size => (
              <option key={size} value={size}>
                {size.replace('px', '')}
              </option>
            ))}
          </select>

          <label className="tiptap-color" title="Text colour">
            <input
              type="color"
              aria-label="Text colour"
              value={editor.getAttributes('textStyle').color ?? '#16181a'}
              onChange={event => editor.chain().focus().setColor(event.target.value).run()}
            />
          </label>
          <Tool
            active={editor.isActive('highlight')}
            title="Highlight"
            onClick={() => editor.chain().focus().toggleHighlight({ color: '#f6e6d8' }).run()}
          >
            <span className="tiptap-highlight" aria-hidden="true" />
          </Tool>
        </div>

        <div className="tiptap-group">
          <Tool
            active={editor.isActive({ textAlign: 'left' })}
            title="Align left"
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
          >
            <AlignLeft />
          </Tool>
          <Tool
            active={editor.isActive({ textAlign: 'center' })}
            title="Align centre"
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
          >
            <AlignCenter />
          </Tool>
          <Tool
            active={editor.isActive({ textAlign: 'right' })}
            title="Align right"
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
          >
            <AlignRight />
          </Tool>
          <Tool title="Clear formatting" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>
            <Eraser />
          </Tool>
        </div>

        <div className="tiptap-group is-end">
          <Tool title="Undo" onClick={() => editor.chain().focus().undo().run()}>
            <Undo />
          </Tool>
          <button type="button" className="tiptap-done" onClick={onCommit}>
            Done
          </button>
        </div>
      </div>

      <EditorContent editor={editor} />
    </div>
  )
}

function blockType(editor: Editor): string {
  if (editor.isActive('heading', { level: 1 })) return 'h1'
  if (editor.isActive('heading', { level: 2 })) return 'h2'
  if (editor.isActive('heading', { level: 3 })) return 'h3'
  if (editor.isActive('blockquote')) return 'blockquote'
  if (editor.isActive('codeBlock')) return 'codeBlock'
  return 'paragraph'
}

function setBlockType(editor: Editor, value: string): void {
  const chain = editor.chain().focus()
  if (value === 'paragraph') chain.setParagraph().run()
  else if (value === 'blockquote') chain.toggleBlockquote().run()
  else if (value === 'codeBlock') chain.toggleCodeBlock().run()
  else chain.toggleHeading({ level: Number(value.replace('h', '')) as 1 | 2 | 3 }).run()
}

interface ToolProps {
  title: string
  active?: boolean
  onClick: () => void
  children: React.ReactNode
}

function Tool({ title, active, onClick, children }: ToolProps) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      className={active ? 'is-on' : undefined}
      onMouseDown={event => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
