import type { PageSize, PageSizeName } from '../../document'
import type { Labels } from '../types'
import { ChevronIcon, CodeIcon, FitIcon, JsonIcon, MinusIcon, PlusIcon, PrinterIcon, RedoIcon, UndoIcon } from '../shared/icons'
import { Tooltip } from '../shared/Tooltip'
import { modifierLabel } from '../shared/keys'

const PRETTY: Record<string, string> = {
  a3: 'A3',
  a4: 'A4',
  a5: 'A5',
  letter: 'Letter',
  legal: 'Legal'
}

export interface ToolbarProps {
  pageSize: PageSize
  pageSizes: PageSizeName[]
  zoom: number
  labels: Labels
  canUndo: boolean
  canRedo: boolean
  readOnly: boolean
  onPageSize: (size: PageSizeName) => void
  onAddPage: () => void
  onUndo: () => void
  onRedo: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onZoomFit: () => void
  onPrint: () => void
  onExportHtml: () => void
  onExportJson: () => void
}

export function Toolbar(props: ToolbarProps) {
  const { labels } = props
  const current = typeof props.pageSize === 'string' ? props.pageSize : 'custom'

  return (
    <div className="ls-toolbar" role="toolbar" aria-label="Document toolbar">
      <div className="ls-toolbar-group">
        <label className="ls-select" title={labels.pageSize}>
          <select
            value={current}
            onChange={event => props.onPageSize(event.target.value as PageSizeName)}
            aria-label={labels.pageSize}
          >
            {props.pageSizes.map(size => (
              <option key={size} value={size}>
                {PRETTY[size] ?? size}
              </option>
            ))}
            {current === 'custom' && <option value="custom">Custom</option>}
          </select>
          <ChevronIcon className="ls-select-chevron" />
        </label>

        <button
          type="button"
          className="ls-ghost-button is-compact"
          onClick={props.onAddPage}
          disabled={props.readOnly}
        >
          <PlusIcon />
          <span>{labels.addPage}</span>
        </button>
      </div>

      <div className="ls-toolbar-group ls-toolbar-center">
        <Tooltip label={labels.undo} shortcut={`${modifierLabel()}Z`}>
          <button
            type="button"
            className="ls-icon-button"
            aria-label={labels.undo}
            onClick={props.onUndo}
            disabled={!props.canUndo}
          >
            <UndoIcon />
          </button>
        </Tooltip>
        <Tooltip label={labels.redo} shortcut={`${modifierLabel()}⇧Z`}>
          <button
            type="button"
            className="ls-icon-button"
            aria-label={labels.redo}
            onClick={props.onRedo}
            disabled={!props.canRedo}
          >
            <RedoIcon />
          </button>
        </Tooltip>
      </div>

      <div className="ls-toolbar-group ls-toolbar-right">
        <div className="ls-zoom">
          <Tooltip label={labels.zoomOut}>
            <button
              type="button"
              className="ls-icon-button"
              aria-label={labels.zoomOut}
              onClick={props.onZoomOut}
            >
              <MinusIcon />
            </button>
          </Tooltip>
          <Tooltip label={labels.zoomFit}>
            <button type="button" className="ls-zoom-value" onClick={props.onZoomFit}>
              {Math.round(props.zoom * 100)}%
            </button>
          </Tooltip>
          <Tooltip label={labels.zoomIn}>
            <button
              type="button"
              className="ls-icon-button"
              aria-label={labels.zoomIn}
              onClick={props.onZoomIn}
            >
              <PlusIcon />
            </button>
          </Tooltip>
          <Tooltip label={labels.zoomFit}>
            <button
              type="button"
              className="ls-icon-button"
              aria-label={labels.zoomFit}
              onClick={props.onZoomFit}
            >
              <FitIcon />
            </button>
          </Tooltip>
        </div>

        <span className="ls-divider" aria-hidden="true" />

        <button type="button" className="ls-ghost-button is-compact" onClick={props.onPrint}>
          <PrinterIcon />
          <span>{labels.print}</span>
        </button>
        <Tooltip label={labels.exportHtml}>
          <button
            type="button"
            className="ls-icon-button"
            aria-label={labels.exportHtml}
            onClick={props.onExportHtml}
          >
            <CodeIcon />
          </button>
        </Tooltip>
        <Tooltip label={labels.exportJson}>
          <button
            type="button"
            className="ls-icon-button"
            aria-label={labels.exportJson}
            onClick={props.onExportJson}
          >
            <JsonIcon />
          </button>
        </Tooltip>
      </div>
    </div>
  )
}
