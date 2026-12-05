import { useMemo, useState } from 'react'
import {
  Leafset,
  blocks as presetBlocks,
  templates,
  createLocalStorage,
  type LeafsetAction,
  type LeafsetDocument,
  type SavedDocument,
  type TemplateData
} from '../src'
import { DataPanel } from './DataPanel'
import { TipTapBlockEditor } from './TipTapBlockEditor'

const storage = createLocalStorage({ prefix: 'leafset-demo' })
const initial = templates[0]!

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export function App() {
  const [templateId, setTemplateId] = useState(initial.id)
  const [document, setDocument] = useState<LeafsetDocument>(() => clone(initial.document))
  const [data, setData] = useState<TemplateData>(() => clone(initial.data))
  const [saved, setSaved] = useState<SavedDocument[]>([])
  const [panel, setPanel] = useState<'data' | 'documents' | null>('data')
  const [actions, setActions] = useState<string[]>([])
  const [richText, setRichText] = useState(false)

  const activeTemplate = useMemo(
    () => templates.find(template => template.id === templateId) ?? initial,
    [templateId]
  )

  const loadTemplate = (id: string) => {
    const template = templates.find(candidate => candidate.id === id)
    if (!template) return
    setTemplateId(template.id)
    setDocument(clone(template.document))
    setData(clone(template.data))
  }

  const refreshSaved = async () => {
    try {
      setSaved((await storage.listDocuments?.()) ?? [])
    } catch {
      setSaved([])
    }
  }

  const onAction = (action: LeafsetAction) => {
    setActions(previous => [action.type, ...previous].slice(0, 6))
  }

  return (
    <div className="demo">
      <header className="demo-header">
        <div className="demo-brand">
          <span className="demo-mark" aria-hidden="true">
            lf
          </span>
          <div>
            <h1>leafset</h1>
            <p>Compose print-ready pages from HTML blocks.</p>
          </div>
        </div>

        <nav className="demo-templates" aria-label="Templates">
          {templates.map(template => (
            <button
              key={template.id}
              type="button"
              className={template.id === templateId ? 'is-active' : ''}
              onClick={() => loadTemplate(template.id)}
              title={template.description}
            >
              {template.name}
            </button>
          ))}
        </nav>

        <div className="demo-actions">
          <button
            type="button"
            className={panel === 'data' ? 'is-active' : ''}
            onClick={() => setPanel(panel === 'data' ? null : 'data')}
          >
            Merge data
          </button>
          <button
            type="button"
            className={richText ? 'is-on' : ''}
            onClick={() => setRichText(value => !value)}
            title="Swap the markup textarea for a TipTap editor"
          >
            Rich text {richText ? 'on' : 'off'}
          </button>
          <button
            type="button"
            className={panel === 'documents' ? 'is-active' : ''}
            onClick={() => {
              setPanel(panel === 'documents' ? null : 'documents')
              void refreshSaved()
            }}
          >
            Saved
          </button>
        </div>
      </header>

      <main className="demo-main">
        <Leafset
          key={templateId}
          name={activeTemplate.name}
          value={document}
          onChange={setDocument}
          blocks={presetBlocks}
          merge={data}
          storage={storage}
          onAction={onAction}
          className="demo-editor"
          renderBlockEditor={
            richText
              ? context => <TipTapBlockEditor key={context.block.id} {...context} />
              : undefined
          }
        />

        {panel && (
          <DataPanel
            mode={panel}
            template={activeTemplate}
            data={data}
            saved={saved}
            onChange={setData}
            onClose={() => setPanel(null)}
            onSave={async name => {
              const result = await storage.saveDocument?.({ name, document })
              await refreshSaved()
              return result ?? null
            }}
            onLoad={next => {
              setDocument(clone(next.document))
              setPanel(null)
            }}
            onReset={() => {
              setDocument(clone(activeTemplate.document))
              setData(clone(activeTemplate.data))
            }}
          />
        )}
      </main>

      <footer className="demo-footer">
        <span>Drag from the palette, click a block to resize it, edit its markup in the inspector.</span>
        <span className="demo-events">
          {actions.length > 0 ? actions.join(' · ') : 'onAction stream idle'}
        </span>
      </footer>
    </div>
  )
}
