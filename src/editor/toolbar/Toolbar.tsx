import type { PageSize, PageSizeName } from '../../document'
import type { Labels } from '../types'
import { ChevronIcon, CodeIcon, FitIcon, JsonIcon, MinusIcon, PlusIcon, PrinterIcon, RedoIcon, UndoIcon } from '../ui/icons'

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
        <button
          type="button"
          className="ls-icon-button"
          title={labels.undo}
          aria-label={labels.undo}
          onClick={props.onUndo}
          disabled={!props.canUndo}
        >
          <UndoIcon />
        </button>
        <button
          type="button"
          className="ls-icon-button"
          title={labels.redo}
          aria-label={labels.redo}
          onClick={props.onRedo}
          disabled={!props.canRedo}
        >
          <RedoIcon />
        </button>
      </div>

      <div className="ls-toolbar-group ls-toolbar-right">
        <div className="ls-zoom">
          <button
            type="button"
            className="ls-icon-button"
            title={labels.zoomOut}
            aria-label={labels.zoomOut}
            onClick={props.onZoomOut}
          >
            <MinusIcon />
          </button>
          <button
            type="button"
            className="ls-zoom-value"
            title={labels.zoomFit}
            onClick={props.onZoomFit}
          >
            {Math.round(props.zoom * 100)}%
          </button>
          <button
            type="button"
            className="ls-icon-button"
            title={labels.zoomIn}
            aria-label={labels.zoomIn}
            onClick={props.onZoomIn}
          >
            <PlusIcon />
          </button>
          <button
            type="button"
            className="ls-icon-button"
            title={labels.zoomFit}
            aria-label={labels.zoomFit}
            onClick={props.onZoomFit}
          >
            <FitIcon />
          </button>
        </div>

        <span className="ls-divider" aria-hidden="true" />

        <button type="button" className="ls-ghost-button is-compact" onClick={props.onPrint}>
          <PrinterIcon />
          <span>{labels.print}</span>
        </button>
        <button
          type="button"
          className="ls-icon-button"
          title={labels.exportHtml}
          aria-label={labels.exportHtml}
          onClick={props.onExportHtml}
        >
          <CodeIcon />
        </button>
        <button
          type="button"
          className="ls-icon-button"
          title={labels.exportJson}
          aria-label={labels.exportJson}
          onClick={props.onExportJson}
        >
          <JsonIcon />
        </button>
      </div>
    </div>
  )
}
