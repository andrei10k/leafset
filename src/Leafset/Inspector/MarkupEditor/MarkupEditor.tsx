import { useState } from 'react'
import type { Block } from '../../../document'
import type { Labels } from '../../types'

export interface MarkupEditorProps {
  block: Block
  labels: Labels
  readOnly: boolean
  onApply: (html: string) => void
}

/** Escape hatch: edit the block markup directly. */
export function MarkupEditor({ block, labels, readOnly, onApply }: MarkupEditorProps) {
  const [draft, setDraft] = useState(block.html ?? '')
  const dirty = draft !== (block.html ?? '')

  return (
    <div className="ls-inspector-section ls-markup">
      <span className="ls-field-label">{labels.editHtml}</span>
      <textarea
        spellCheck={false}
        value={draft}
        readOnly={readOnly}
        onChange={event => setDraft(event.target.value)}
        rows={10}
        aria-label={labels.editHtml}
      />
      <button
        type="button"
        className="ls-button"
        disabled={readOnly || !dirty}
        onClick={() => onApply(draft)}
      >
        {labels.apply}
      </button>
    </div>
  )
}
