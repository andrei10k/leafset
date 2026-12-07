import type { KeyboardEvent } from 'react'
import { useDroppable } from '@dnd-kit/core'
import type { Block, Guide, Page, ResolvedPageSize, TemplateData } from '../../../document'
import type { Labels, LeafsetProps } from '../../types'
import { BlockView } from './BlockView'
import { SelectionActions } from './SelectionActions'
import { ArrowDownIcon, ArrowUpIcon, CopyIcon, TrashIcon } from '../../shared/icons'
import { Tooltip } from '../../shared/Tooltip'
import { cx } from '../../shared/utils'

export interface PageViewProps {
  page: Page
  pageIndex: number
  pageCount: number
  size: ResolvedPageSize
  zoom: number
  selectedId: string | null
  readOnly: boolean
  merge: TemplateData
  labels: Labels
  guides: Guide[]
  canSave: boolean
  isSaved: boolean
  renderBlock?: LeafsetProps['renderBlock']
  onSelect: (blockId: string | null) => void
  onBegin: () => void
  onLive: (blockId: string, patch: Partial<Block>) => void
  onCommit: () => void
  onGuides: (guides: Guide[]) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>, block: Block) => void
  onDuplicatePage: () => void
  onRemovePage: () => void
  onMovePage: (direction: -1 | 1) => void
  onDuplicateBlock: (blockId: string) => void
  onRemoveBlock: (blockId: string) => void
  onReorderBlock: (blockId: string, where: 'front' | 'back') => void
  onToggleLock: (blockId: string) => void
  onSaveBlock: (blockId: string) => void
}

export function PageView(props: PageViewProps) {
  const { page, pageIndex, pageCount, size, zoom, selectedId, readOnly, labels } = props

  const { setNodeRef, isOver } = useDroppable({ id: page.id, data: { pageId: page.id } })

  const selectedBlock = page.blocks.find(block => block.id === selectedId) ?? null
  const selectedIndex = selectedBlock ? page.blocks.indexOf(selectedBlock) : -1
  const others = page.blocks
    .filter(block => block.id !== selectedId && !block.hidden)
    .map(block => ({
      x: block.x,
      y: block.y,
      width: block.width ?? 0,
      height: block.height ?? 0
    }))

  return (
    <div
      className="ls-page-slot"
      style={{ width: Math.round(size.widthPx * zoom), height: Math.round(size.heightPx * zoom) }}
    >
      <div className="ls-page-meta">
        <span className="ls-page-label">{labels.pageLabel(pageIndex + 1, pageCount)}</span>
        {!readOnly && (
          <div className="ls-page-controls">
            <Tooltip label={labels.duplicate} side="bottom">
              <button
                type="button"
                className="ls-icon-button"
                aria-label={labels.duplicate}
                onClick={props.onDuplicatePage}
              >
                <CopyIcon size={13} />
              </button>
            </Tooltip>
            <Tooltip label={labels.moveUp} side="bottom">
              <button
                type="button"
                className="ls-icon-button"
                aria-label={labels.moveUp}
                disabled={pageIndex === 0}
                onClick={() => props.onMovePage(-1)}
              >
                <ArrowUpIcon size={13} />
              </button>
            </Tooltip>
            <Tooltip label={labels.moveDown} side="bottom">
              <button
                type="button"
                className="ls-icon-button"
                aria-label={labels.moveDown}
                disabled={pageIndex === pageCount - 1}
                onClick={() => props.onMovePage(1)}
              >
                <ArrowDownIcon size={13} />
              </button>
            </Tooltip>
            <Tooltip label={labels.remove} side="bottom">
              <button
                type="button"
                className="ls-icon-button is-danger"
                aria-label={labels.remove}
                disabled={pageCount <= 1}
                onClick={props.onRemovePage}
              >
                <TrashIcon size={13} />
              </button>
            </Tooltip>
          </div>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={cx('ls-page', isOver && 'is-drop-target')}
        data-page-id={page.id}
        style={{
          width: size.widthPx,
          height: size.heightPx,
          transform: `scale(${zoom})`,
          transformOrigin: 'top left'
        }}
        onPointerDown={event => {
          if (event.target === event.currentTarget) props.onSelect(null)
        }}
      >
        {page.blocks.map(block => (
          <BlockView
            key={block.id}
            block={block}
            pageIndex={pageIndex}
            pageCount={pageCount}
            pageSize={{ width: size.widthPx, height: size.heightPx }}
            others={others}
            zoom={zoom}
            selected={block.id === selectedId}
            readOnly={readOnly}
            merge={{ ...props.merge, page: pageIndex + 1, pages: pageCount }}
            renderBlock={props.renderBlock}
            onSelect={props.onSelect}
            onBegin={props.onBegin}
            onLive={patch => props.onLive(block.id, patch)}
            onCommit={props.onCommit}
            onGuides={props.onGuides}
            onKeyDown={props.onKeyDown}
          />
        ))}

        {page.blocks.length === 0 && (
          <div className="ls-empty">
            <span className="ls-empty-mark" aria-hidden="true">
              +
            </span>
            {!readOnly && <span>{labels.emptyPage}</span>}
          </div>
        )}

        {props.guides.map((guide, index) => (
          <div
            key={`${guide.axis}-${index}`}
            className={cx('ls-guide', `ls-guide-${guide.axis}`)}
            style={guide.axis === 'x' ? { left: guide.at } : { top: guide.at }}
          />
        ))}
      </div>

      {selectedBlock && !readOnly && (
        <SelectionActions
          block={selectedBlock}
          zoom={zoom}
          pageWidth={Math.round(size.widthPx * zoom)}
          atFront={selectedIndex === page.blocks.length - 1}
          atBack={selectedIndex === 0}
          labels={labels}
          canSave={props.canSave}
          isSaved={props.isSaved}
          onDuplicate={() => props.onDuplicateBlock(selectedBlock.id)}
          onRemove={() => props.onRemoveBlock(selectedBlock.id)}
          onFront={() => props.onReorderBlock(selectedBlock.id, 'front')}
          onBack={() => props.onReorderBlock(selectedBlock.id, 'back')}
          onLock={() => props.onToggleLock(selectedBlock.id)}
          onSave={() => props.onSaveBlock(selectedBlock.id)}
        />
      )}
    </div>
  )
}
