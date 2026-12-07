import { useMemo, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { renderTemplate, type Block, type Box, type Guide, type TemplateData } from '../../../../document'
import { createGestureHandlers, RESIZE_HANDLES } from './hooks/useBlockGesture'
import { cx } from '../../../shared/utils'

export interface BlockViewProps {
  block: Block
  pageIndex: number
  pageCount: number
  pageSize: { width: number; height: number }
  others: Box[]
  zoom: number
  selected: boolean
  readOnly: boolean
  merge: TemplateData
  renderBlock?: (block: Block, context: { pageIndex: number; pageCount: number }) => ReactNode
  onSelect: (blockId: string) => void
  onBegin: () => void
  onLive: (patch: Partial<Block>) => void
  onCommit: () => void
  onGuides: (guides: Guide[]) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>, block: Block) => void
}

export function BlockView(props: BlockViewProps) {
  const {
    block,
    pageIndex,
    pageCount,
    pageSize,
    others,
    zoom,
    selected,
    readOnly,
    merge,
    renderBlock,
    onSelect,
    onBegin,
    onLive,
    onCommit,
    onGuides,
    onKeyDown
  } = props

  const elementRef = useRef<HTMLDivElement>(null)

  const html = useMemo(
    () => (block.html ? renderTemplate(block.html, merge) : ''),
    [block.html, merge]
  )

  const interative = !readOnly && !block.locked

  const measured = (): Box => {
    const element = elementRef.current
    return {
      x: block.x,
      y: block.y,
      width: block.width ?? element?.offsetWidth ?? 0,
      height: block.height ?? element?.offsetHeight ?? 0
    }
  }

  const gestures = createGestureHandlers({
    zoom,
    page: pageSize,
    others,
    threshold: 6,
    onBegin,
    onMove: patch => onLive(patch),
    onCommit,
    onGuides
  })

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    onSelect(block.id)
    if (!interative) return
    gestures.startMove(event, measured())
  }

  const custom = renderBlock?.(block, { pageIndex, pageCount })

  return (
    <div
      ref={elementRef}
      className={cx(
        'ls-block',
        selected && 'is-selected',
        block.locked && 'is-locked',
        readOnly && 'is-readonly'
      )}
      data-block-id={block.id}
      style={{
        left: block.x,
        top: block.y,
        width: block.width,
        height: block.height
      }}
      role="group"
      aria-label={block.type && block.type !== 'html' ? block.type : 'content block'}
      tabIndex={readOnly ? -1 : 0}
      onPointerDown={handlePointerDown}
      onFocus={() => onSelect(block.id)}
      onKeyDown={event => onKeyDown(event, block)}
    >
      <div className="ls-block-content">
        {custom !== undefined ? (
          custom
        ) : (
          // No extra wrapper: block markup often relies on height: 100%.
          <div className="ls-block-fill" dangerouslySetInnerHTML={{ __html: html }} />
        )}
      </div>

      {selected && interative && (
        <>
          {RESIZE_HANDLES.map(handle => (
            <div
              key={handle.direction}
              className={cx('ls-handle', handle.className)}
              aria-hidden="true"
              onPointerDown={event => gestures.startResize(event, measured(), handle.direction)}
            />
          ))}
        </>
      )}
    </div>
  )
}
