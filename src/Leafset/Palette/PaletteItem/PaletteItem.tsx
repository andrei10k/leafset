import { useDraggable } from '@dnd-kit/core'
import type { BlockDefinition } from '../../../document'
import { TrashIcon } from '../../shared/icons'
import { cx } from '../../shared/utils'

const THUMB_SCALE = 0.19

export interface PaletteItemProps {
  definition: BlockDefinition
  canDelete: boolean
  deleteLabel: string
  onAdd: () => void
  onDelete: () => void
}

export function PaletteItem(props: PaletteItemProps) {
  const { definition, canDelete, deleteLabel, onAdd, onDelete } = props
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: definition.id,
    data: { definition }
  })

  const width = Math.max(definition.defaultWidth ?? 320, 1)

  return (
    <div
      ref={setNodeRef}
      className={cx('ls-item', isDragging && 'is-dragging')}
      aria-label={`Add ${definition.name}`}
      onClick={onAdd}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onAdd()
        }
      }}
      {...listeners}
      {...attributes}
    >
      <span className="ls-thumb" aria-hidden="true">
        {definition.html ? (
          <span
            className="ls-thumb-scaled"
            style={{ width, transform: `scale(${THUMB_SCALE})` }}
            dangerouslySetInnerHTML={{ __html: definition.html }}
          />
        ) : (
          <span className="ls-thumb-placeholder">{definition.type ?? 'block'}</span>
        )}
      </span>
      <span className="ls-item-name">{definition.name}</span>

      {canDelete && (
        <button
          type="button"
          className="ls-item-delete"
          title={deleteLabel}
          aria-label={deleteLabel}
          onPointerDown={event => event.stopPropagation()}
          onClick={event => {
            event.stopPropagation()
            onDelete()
          }}
        >
          <TrashIcon size={14} />
        </button>
      )}
    </div>
  )
}
