import type { Block } from '../../document'
import type { Labels } from '../types'
import { BackIcon, BookmarkIcon, CopyIcon, FrontIcon, LockIcon, TrashIcon, UnlockIcon } from '../ui/icons'

export interface SelectionActionsProps {
  block: Block
  zoom: number
  labels: Labels
  canSave: boolean
  onDuplicate: () => void
  onRemove: () => void
  onFront: () => void
  onBack: () => void
  onLock: () => void
  onSave: () => void
}

/** Floating toolbar anchored to the selected block, in screen space (not scaled). */
export function SelectionActions(props: SelectionActionsProps) {
  const { block, zoom, labels, canSave } = props
  const height = (block.height ?? 0) * zoom
  const top = block.y * zoom - 42
  const placeBelow = top < 0

  return (
    <div
      className="ls-block-actions"
      style={{
        left: Math.max(0, block.x * zoom),
        top: placeBelow ? block.y * zoom + height + 10 : top,
        maxWidth: Math.max(260, (block.width ?? 0) * zoom)
      }}
      onPointerDown={event => event.stopPropagation()}
    >
      <button type="button" className="ls-icon-button" title={labels.duplicate} onClick={props.onDuplicate}>
        <CopyIcon />
      </button>
      <button type="button" className="ls-icon-button" title={labels.bringFront} onClick={props.onFront}>
        <FrontIcon />
      </button>
      <button type="button" className="ls-icon-button" title={labels.sendBack} onClick={props.onBack}>
        <BackIcon />
      </button>
      <button
        type="button"
        className="ls-icon-button"
        title={block.locked ? labels.unlock : labels.lock}
        onClick={props.onLock}
      >
        {block.locked ? <UnlockIcon /> : <LockIcon />}
      </button>
      {canSave && (
        <button type="button" className="ls-icon-button" title={labels.saveBlock} onClick={props.onSave}>
          <BookmarkIcon />
        </button>
      )}
      <span className="ls-divider" aria-hidden="true" />
      <button type="button" className="ls-icon-button is-danger" title={labels.remove} onClick={props.onRemove}>
        <TrashIcon />
      </button>
    </div>
  )
}
