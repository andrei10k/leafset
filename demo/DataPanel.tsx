import { useEffect, useState } from 'react'
import type { LeafsetTemplate, SavedDocument, TemplateData } from '../src'

export interface DataPanelProps {
  mode: 'data' | 'documents'
  template: LeafsetTemplate
  data: TemplateData
  saved: SavedDocument[]
  onChange: (data: TemplateData) => void
  onClose: () => void
  onSave: (name: string) => Promise<SavedDocument | null>
  onLoad: (document: SavedDocument) => void
  onReset: () => void
}

const FIELDS: Array<{ key: string; label: string }> = [
  { key: 'company-name', label: 'Company' },
  { key: 'client-name', label: 'Client' },
  { key: 'client-company', label: 'Client company' },
  { key: 'invoice-number', label: 'Reference' },
  { key: 'due-date', label: 'Due date' },
  { key: 'total', label: 'Total' }
]

export function DataPanel(props: DataPanelProps) {
  const { mode, template, data, saved } = props
  const [name, setName] = useState(template.name)
  const [status, setStatus] = useState('')

  useEffect(() => {
    setName(template.name)
  }, [template])

  const update = (key: string, value: string) => {
    props.onChange({ ...data, [key]: value })
  }

  return (
    <aside className="demo-panel" aria-label={mode === 'data' ? 'Merge data' : 'Saved documents'}>
      <header className="demo-panel-head">
        <h2>{mode === 'data' ? 'Merge data' : 'Saved documents'}</h2>
        <button type="button" onClick={props.onClose} aria-label="Close">
          ✕
        </button>
      </header>

      {mode === 'data' ? (
        <div className="demo-panel-body">
          <p className="demo-note">
            These values fill the <code>{'{{fields}}'}</code> in the template. Edit one and watch the
            page update, then print.
          </p>

          {FIELDS.map(field => (
            <label key={field.key} className="demo-field">
              <span>{field.label}</span>
              <input
                value={String(data[field.key] ?? '')}
                onChange={event => update(field.key, event.target.value)}
              />
            </label>
          ))}

          <div className="demo-panel-actions">
            <button type="button" onClick={props.onReset}>
              Reset template
            </button>
          </div>
        </div>
      ) : (
        <div className="demo-panel-body">
          <label className="demo-field">
            <span>Document name</span>
            <input value={name} onChange={event => setName(event.target.value)} />
          </label>
          <div className="demo-panel-actions">
            <button
              type="button"
              className="is-primary"
              onClick={async () => {
                const result = await props.onSave(name || 'Untitled')
                setStatus(result ? 'Saved to localStorage' : 'Nothing saved')
              }}
            >
              Save current
            </button>
          </div>
          {status && <p className="demo-note">{status}</p>}

          <ul className="demo-doclist">
            {saved.length === 0 && <li className="demo-empty">No documents saved yet.</li>}
            {saved.map(document => (
              <li key={document.id}>
                <button type="button" onClick={() => props.onLoad(document)}>
                  <span>{document.name}</span>
                  <span className="demo-date">{new Date(document.updatedAt).toLocaleString()}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  )
}
