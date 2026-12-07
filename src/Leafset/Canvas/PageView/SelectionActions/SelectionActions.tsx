import { useLayoutEffect, useRef, useState } from 'react'
import type { Block } from '../../../../document'
import type { Labels } from '../../../types'
import { Tooltip } from '../../../shared/Tooltip'
import {
  BackIcon,
  BookmarkFilledIcon,
  BookmarkIcon,
  CopyIcon,
  FrontIcon,
  LockIcon,
  TrashIcon,
  UnlockIcon
} from '../../../shared/icons'
import { modifierLabel } from '../../../shared/keys'

export interface SelectionActionsProps {
  block: Block
  zoom: number
  pageWidth: number
  atFront: boolean
  atBack: boolean
  labels: Labels
  canSave: boolean
  isSaved: boolean
  onDuplicate: () => void
  onRemove: () => void
  onFront: () => void
  onBack: () => void
  onLock: () => void
  onSave: () => void
}

/** Floating toolbar anchored to the selected block, in screen space (not scaled). */
export function SelectionActions(props: SelectionActionsProps) {
  const { block, zoom, pageWidth, atFront, atBack, labels, canSave, isSaved } = props
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  // Buttons appear and disappear (lock, save), so measure instead of guessing.
  useLayoutEffect(() => {
    setWidth(ref.current?.offsetWidth ?? 0)
  }, [canSave, isSaved, block.locked])

  const height = (block.height ?? 0) * zoom
  const top = block.y * zoom - 42
  const placeBelow = top < 0
  const left = Math.max(0, Math.min(block.x * zoom, Math.max(0, pageWidth - width)))

  return (
    <div
      ref={ref}
      className="ls-block-actions"
      role="toolbar"
      aria-label="Block actions"
      style={{
        left,
        top: placeBelow ? block.y * zoom + height + 10 : top
      }}
      onPointerDown={event => event.stopPropagation()}
    >
      <Tooltip label={labels.duplicate} shortcut={`${modifierLabel()}D`}>
        <button
          type="button"
          className="ls-icon-button"
          aria-label={labels.duplicate}
          onClick={props.onDuplicate}
        >
          <CopyIcon />
        </button>
      </Tooltip>

      <Tooltip label={labels.bringFront}>
        <button
          type="button"
          className="ls-icon-button"
          aria-label={labels.bringFront}
          disabled={atFront}
          onClick={props.onFront}
        >
          <FrontIcon />
        </button>
      </Tooltip>

      <Tooltip label={labels.sendBack}>
        <button
          type="button"
          className="ls-icon-button"
          aria-label={labels.sendBack}
          disabled={atBack}
          onClick={props.onBack}
        >
          <BackIcon />
        </button>
      </Tooltip>

      <Tooltip label={block.locked ? labels.unlock : labels.lock}>
        <button
          type="button"
          className={`ls-icon-button${block.locked ? ' is-on' : ''}`}
          aria-label={block.locked ? labels.unlock : labels.lock}
          aria-pressed={Boolean(block.locked)}
          onClick={props.onLock}
        >
          {block.locked ? <LockIcon /> : <UnlockIcon />}
        </button>
      </Tooltip>

      {canSave && (
        <Tooltip label={isSaved ? labels.savedBlock : labels.saveBlock}>
          <button
            type="button"
            className={`ls-icon-button${isSaved ? ' is-on' : ''}`}
            aria-label={isSaved ? labels.savedBlock : labels.saveBlock}
            disabled={isSaved}
            onClick={props.onSave}
          >
            {isSaved ? <BookmarkFilledIcon /> : <BookmarkIcon />}
          </button>
        </Tooltip>
      )}

      <span className="ls-divider" aria-hidden="true" />

      <Tooltip label={labels.remove} shortcut="⌫">
        <button
          type="button"
          className="ls-icon-button is-danger"
          aria-label={labels.remove}
          onClick={props.onRemove}
        >
          <TrashIcon />
        </button>
      </Tooltip>
    </div>
  )
}
