import type { Block } from '../../document'
import type { Labels } from '../types'
import { NumberField } from './NumberField'
import { TextField } from './TextField'
import { MarkupEditor } from './MarkupEditor'
import { BookmarkFilledIcon, BookmarkIcon, CopyIcon, LockIcon, TrashIcon, UnlockIcon } from '../shared/icons'
import type { ReactNode } from 'react'

export interface InspectorProps {
  block: Block | null
  labels: Labels
  canSave: boolean
  isSaved: boolean
  readOnly: boolean
  /** Replaces `MarkupEditor` when the host supplied `renderBlockEditor`. */
  editorSlot?: ReactNode
  onPatch: (patch: Partial<Block>) => void
  onDuplicate: () => void
  onRemove: () => void
  onSave: () => void
  onToggleLock: () => void
}

export function Inspector(props: InspectorProps) {
  const { block, labels, readOnly } = props

  if (!block) {
    return (
      <aside className="ls-inspector" aria-label={labels.inspector}>
        <header className="ls-inspector-head">
          <span className="ls-eyebrow">{labels.inspector}</span>
        </header>
        <p className="ls-inspector-empty">{labels.inspectorEmpty}</p>
      </aside>
    )
  }

  const isHtml = !block.type || block.type === 'html'

  return (
    <aside className="ls-inspector" aria-label={labels.inspector}>
      <header className="ls-inspector-head">
        <span className="ls-eyebrow">{labels.inspector}</span>
        <span className="ls-badge">{isHtml ? 'html' : block.type}</span>
      </header>

      <div className="ls-inspector-section">
        <TextField
          label={labels.blockName}
          value={String(block.data?.name ?? '')}
          placeholder="Block name"
          disabled={readOnly}
          onCommit={name => props.onPatch({ data: { ...block.data, name } })}
        />
      </div>

      <div className="ls-inspector-section">
        <span className="ls-field-label">{labels.position}</span>
        <div className="ls-field-row">
          <NumberField
            label="X"
            value={block.x}
            disabled={readOnly}
            onCommit={x => props.onPatch({ x })}
          />
          <NumberField
            label="Y"
            value={block.y}
            disabled={readOnly}
            onCommit={y => props.onPatch({ y })}
          />
        </div>
      </div>

      <div className="ls-inspector-section">
        <span className="ls-field-label">{labels.size}</span>
        <div className="ls-field-row">
          <NumberField
            label={labels.width}
            value={block.width}
            placeholder="auto"
            disabled={readOnly}
            onCommit={width => props.onPatch({ width })}
          />
          <NumberField
            label={labels.height}
            value={block.height}
            placeholder="auto"
            disabled={readOnly}
            onCommit={height => props.onPatch({ height })}
          />
        </div>
      </div>

      {!readOnly && (
        <div className="ls-inspector-actions">
          <button type="button" className="ls-ghost-button is-compact" onClick={props.onToggleLock}>
            {block.locked ? <UnlockIcon /> : <LockIcon />}
            <span>{block.locked ? labels.unlock : labels.lock}</span>
          </button>
          <button type="button" className="ls-ghost-button is-compact" onClick={props.onDuplicate}>
            <CopyIcon />
            <span>{labels.duplicate}</span>
          </button>
          {props.canSave && (
            <button
              type="button"
              className="ls-ghost-button is-compact"
              onClick={props.onSave}
              disabled={props.isSaved}
            >
              {props.isSaved ? <BookmarkFilledIcon /> : <BookmarkIcon />}
              <span>{props.isSaved ? labels.savedBlock : labels.saveBlock}</span>
            </button>
          )}
          <button type="button" className="ls-ghost-button is-compact is-danger" onClick={props.onRemove}>
            <TrashIcon />
            <span>{labels.remove}</span>
          </button>
        </div>
      )}

      {isHtml &&
        (props.editorSlot ?? (
          <MarkupEditor
            key={block.id}
            block={block}
            labels={labels}
            readOnly={readOnly}
            onApply={html => props.onPatch({ html })}
          />
        ))}
    </aside>
  )
}
