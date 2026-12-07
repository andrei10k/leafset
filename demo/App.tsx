import { lazy, Suspense, useMemo, useState } from 'react'
import {
  Leafset,
  blocks as presetBlocks,
  templates,
  createLocalStorage,
  type LeafsetAction,
  type LeafsetDocument,
  type LeafsetTheme,
  type SavedDocument,
  type TemplateData
} from '../src'
import { DataPanel } from './DataPanel'

// TipTap is a dev dependency of the demo only; keep it out of the first load.
const TipTapBlockEditor = lazy(() =>
  import('./TipTapBlockEditor').then(module => ({ default: module.TipTapBlockEditor }))
)

const storage = createLocalStorage({ prefix: 'leafset-demo', maxImageBytes: 512 * 1024 })
const initial = templates[0]!

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

const THEMES: Record<string, { label: string; theme?: LeafsetTheme }> = {
  default: { label: 'Default' },
  slate: {
    label: 'Slate',
    theme: {
      canvas: '#eaeef1',
      surface: '#f6f8fa',
      ink: '#14212b',
      inkSoft: '#31414d',
      muted: '#66757f',
      line: '#dbe2e7',
      lineStrong: '#b9c5cd',
      accent: '#2b5c8a',
      accentInk: '#ffffff'
    }
  },
  terracotta: {
    label: 'Terracotta',
    theme: {
      canvas: '#f1eee8',
      surface: '#faf7f2',
      line: '#e6dfd4',
      lineStrong: '#cec2b0',
      accent: '#b4521e',
      accentInk: '#ffffff'
    }
  }
}

export function App() {
  const [templateId, setTemplateId] = useState(initial.id)
  const [document, setDocument] = useState<LeafsetDocument>(() => clone(initial.document))
  const [data, setData] = useState<TemplateData>(() => clone(initial.data))
  const [saved, setSaved] = useState<SavedDocument[]>([])
  const [panel, setPanel] = useState<'data' | 'documents' | null>(null)
  const [actions, setActions] = useState<string[]>([])
  const [richText, setRichText] = useState(false)
  const [themeName, setThemeName] = useState<keyof typeof THEMES>('default')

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
    setActions(previous => [action.type, ...previous].slice(0, 5))
  }

  return (
    <div className="demo">
      <header className="demo-bar">
        <div className="demo-id">
          <span className="demo-wordmark">leafset</span>
          <span className="demo-sub">document composer</span>
        </div>

        <nav className="demo-tabs" aria-label="Templates">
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

        <div className="demo-controls">
          <select
            aria-label="Theme"
            value={themeName}
            onChange={event => setThemeName(event.target.value as keyof typeof THEMES)}
          >
            {Object.entries(THEMES).map(([key, value]) => (
              <option key={key} value={key}>
                {value.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={richText ? 'is-on' : ''}
            aria-pressed={richText}
            onClick={() => setRichText(value => !value)}
            title="Swap the markup textarea for a TipTap editor"
          >
            Rich text
          </button>
          <button
            type="button"
            className={panel === 'data' ? 'is-active' : ''}
            onClick={() => setPanel(panel === 'data' ? null : 'data')}
          >
            Data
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
          <a
            className="demo-repo"
            href="https://github.com/andrei10k/leafset"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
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
          theme={THEMES[themeName]?.theme}
          labels={{ print: 'Print / Save PDF' }}
          onAction={onAction}
          className="demo-editor"
          renderBlockEditor={
            richText
              ? context => (
                  <Suspense
                    fallback={<div className="demo-editor-loading">Loading editor…</div>}
                  >
                    <TipTapBlockEditor key={context.block.id} {...context} />
                  </Suspense>
                )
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
        <span>
          Drag from the palette. Click a block to move, resize or edit it. Saved blocks and
          documents stay in this browser.
        </span>
        <span className="demo-events">
          {actions.length > 0 ? actions.join(' / ') : 'no actions yet'}
        </span>
      </footer>
    </div>
  )
}
