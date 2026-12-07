import type { KeyboardEvent, RefObject } from 'react'
import type { Block, Guide, LeafsetDocument, ResolvedPageSize, TemplateData } from '../../document'
import type { Labels, LeafsetProps } from '../types'
import { PageView } from './PageView'
import { PlusIcon } from '../shared/icons'

export interface CanvasProps {
  document: LeafsetDocument
  size: ResolvedPageSize
  zoom: number
  selectedId: string | null
  readOnly: boolean
  merge: TemplateData
  labels: Labels
  guides: Guide[]
  canSave: boolean
  isSaved: boolean
  viewportRef: RefObject<HTMLDivElement>
  renderBlock?: LeafsetProps['renderBlock']
  onSelect: (blockId: string | null) => void
  onBegin: () => void
  onLive: (blockId: string, patch: Partial<Block>) => void
  onCommit: () => void
  onGuides: (guides: Guide[]) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>, block: Block) => void
  onAddPage: () => void
  onDuplicatePage: (pageId: string) => void
  onRemovePage: (pageId: string) => void
  onMovePage: (from: number, to: number) => void
  onDuplicateBlock: (blockId: string) => void
  onRemoveBlock: (blockId: string) => void
  onReorderBlock: (blockId: string, where: 'front' | 'back') => void
  onToggleLock: (blockId: string) => void
  onSaveBlock: (blockId: string) => void
}

export function Canvas(props: CanvasProps) {
  const { document: doc, size, zoom, labels, viewportRef, readOnly } = props

  return (
    <div className="ls-canvas" ref={viewportRef}>
      <div className="ls-stack">
        {doc.pages.map((page, index) => (
          <PageView
            key={page.id}
            page={page}
            pageIndex={index}
            pageCount={doc.pages.length}
            size={size}
            zoom={zoom}
            selectedId={props.selectedId}
            readOnly={readOnly}
            merge={props.merge}
            labels={labels}
            guides={props.guides}
            canSave={props.canSave}
            isSaved={props.isSaved}
            renderBlock={props.renderBlock}
            onSelect={props.onSelect}
            onBegin={props.onBegin}
            onLive={props.onLive}
            onCommit={props.onCommit}
            onGuides={props.onGuides}
            onKeyDown={props.onKeyDown}
            onDuplicatePage={() => props.onDuplicatePage(page.id)}
            onRemovePage={() => props.onRemovePage(page.id)}
            onMovePage={direction => props.onMovePage(index, index + direction)}
            onDuplicateBlock={props.onDuplicateBlock}
            onRemoveBlock={props.onRemoveBlock}
            onReorderBlock={props.onReorderBlock}
            onToggleLock={props.onToggleLock}
            onSaveBlock={props.onSaveBlock}
          />
        ))}

        {!readOnly && (
          <button
            type="button"
            className="ls-add-page"
            style={{ width: Math.round(size.widthPx * zoom) }}
            onClick={props.onAddPage}
          >
            <PlusIcon />
            <span>{labels.addPage}</span>
          </button>
        )}
      </div>
    </div>
  )
}
