import { useMemo, useState } from 'react'
import type { BlockDefinition } from '../../document'
import type { Labels } from '../types'
import { PaletteItem } from './PaletteItem'
import { ImageIcon, PlusIcon, SearchIcon } from '../shared/icons'
import { cx } from '../shared/utils'

export interface PaletteProps {
  blocks: BlockDefinition[]
  saved: BlockDefinition[]
  labels: Labels
  canUpload: boolean
  canCreate: boolean
  canDeleteSaved: boolean
  busy: boolean
  onAdd: (definition: BlockDefinition) => void
  onCreate: () => void
  onDeleteSaved: (id: string) => void
  onUpload: () => void
}

type Tab = 'blocks' | 'saved'

export function Palette(props: PaletteProps) {
  const { blocks, saved, labels } = props
  const [tab, setTab] = useState<Tab>('blocks')
  const [query, setQuery] = useState('')

  const groups = useMemo(() => {
    const source = tab === 'blocks' ? blocks : saved
    const needle = query.trim().toLowerCase()
    const filtered = needle
      ? source.filter(
          block =>
            block.name.toLowerCase().includes(needle) ||
            block.category.toLowerCase().includes(needle)
        )
      : source

    const byCategory = new Map<string, BlockDefinition[]>()
    for (const block of filtered) {
      const list = byCategory.get(block.category) ?? []
      list.push(block)
      byCategory.set(block.category, list)
    }

    return [...byCategory.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([category, items]) => ({
        category,
        items: [...items].sort((a, b) => a.name.localeCompare(b.name))
      }))
  }, [blocks, saved, tab, query])

  return (
    <aside className="ls-palette" aria-label={labels.blocks}>
      <div className="ls-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'blocks'}
          className={cx('ls-tab', tab === 'blocks' && 'is-active')}
          onClick={() => setTab('blocks')}
        >
          {labels.blocks}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'saved'}
          className={cx('ls-tab', tab === 'saved' && 'is-active')}
          onClick={() => setTab('saved')}
        >
          {labels.saved}
          {saved.length > 0 && <span className="ls-tab-count">{saved.length}</span>}
        </button>
      </div>

      <label className="ls-search">
        <SearchIcon className="ls-search-icon" />
        <input
          type="search"
          value={query}
          placeholder={labels.searchPlaceholder}
          onChange={event => setQuery(event.target.value)}
        />
      </label>

      <div className="ls-palette-body">
        {groups.length === 0 && (
          <p className="ls-palette-note">
            {tab === 'saved' && !query.trim() ? labels.savedEmpty : labels.noResults}
          </p>
        )}

        {groups.map(group => (
          <section key={group.category} className="ls-group">
            <h3 className="ls-group-title">{group.category}</h3>
            <div className="ls-group-items">
              {group.items.map(definition => (
                <PaletteItem
                  key={definition.id}
                  definition={definition}
                  canDelete={tab === 'saved' && props.canDeleteSaved}
                  deleteLabel={labels.removeFromLibrary}
                  onAdd={() => props.onAdd(definition)}
                  onDelete={() => props.onDeleteSaved(definition.id)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="ls-palette-foot">
        <button
          type="button"
          className="ls-ghost-button"
          onClick={props.onCreate}
          disabled={!props.canCreate}
        >
          <PlusIcon />
          <span>{labels.newBlock}</span>
        </button>
        <button
          type="button"
          className="ls-ghost-button"
          onClick={props.onUpload}
          disabled={!props.canUpload || props.busy}
          title={props.canUpload ? labels.insertImage : labels.noStorage}
        >
          <ImageIcon />
          <span>{labels.insertImage}</span>
        </button>
      </div>
    </aside>
  )
}

/** Overlay shown while a palette item is dragged over the canvas. */
export function PaletteDragOverlay({ definition }: { definition: BlockDefinition | null }) {
  if (!definition) return null
  return (
    <div className="ls-drag-ghost">
      <span className="ls-drag-ghost-name">{definition.name}</span>
      <span className="ls-drag-ghost-hint">{definition.category}</span>
    </div>
  )
}
