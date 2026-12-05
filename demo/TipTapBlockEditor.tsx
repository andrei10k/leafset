import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import type { BlockEditorContext } from '../src'
import { inlineProse } from './inlineProse'

/**
 * A working `renderBlockEditor` implementation.
 * TipTap is a demo dependency only: leafset never imports it.
 */
export function TipTapBlockEditor({ block, onChange, onCommit }: BlockEditorContext) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: block.html ?? '',
    editorProps: { attributes: { class: 'tiptap-content', spellcheck: 'false' } },
    onUpdate: ({ editor }) => onChange({ html: inlineProse(editor.getHTML()) }),
    onBlur: () => onCommit()
  })

  if (!editor) return null

  return (
    <div className="tiptap-shell">
      <div className="tiptap-toolbar" role="toolbar" aria-label="Formatting">
        <Tool active={editor.isActive('bold')} title="Bold" onClick={() => editor.chain().focus().toggleBold().run()}>
          <strong>B</strong>
        </Tool>
        <Tool active={editor.isActive('italic')} title="Italic" onClick={() => editor.chain().focus().toggleItalic().run()}>
          <em>I</em>
        </Tool>
        <Tool
          active={editor.isActive('heading', { level: 2 })}
          title="Heading"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </Tool>
        <Tool
          active={editor.isActive('bulletList')}
          title="Bullet list"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          ••
        </Tool>
        <Tool
          active={editor.isActive('orderedList')}
          title="Numbered list"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          1.
        </Tool>
        <span className="tiptap-spacer" />
        <Tool title="Undo" onClick={() => editor.chain().focus().undo().run()}>
          ↶
        </Tool>
        <Tool title="Finish editing" onClick={onCommit}>
          Done
        </Tool>
      </div>

      <EditorContent editor={editor} />
    </div>
  )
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
