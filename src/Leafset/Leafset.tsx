import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent
} from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent
} from '@dnd-kit/core'
import {
  addBlock as insertBlock,
  addPage as appendPage,
  createPage,
  duplicateBlock as copyBlock,
  duplicatePage as copyPage,
  findBlock,
  movePage as shiftPage,
  removeBlock as dropBlock,
  removePage as dropPage,
  reorderBlock as restackBlock,
  resolvePageSize,
  serializeDocument,
  setPageSize as applyPageSize,
  uid,
  updateBlock as patchDocumentBlock,
  type Block,
  type BlockDefinition,
  type Guide,
  type LeafsetDocument,
  type PageSize,
  type PageSizeName,
  type TemplateData
} from '../document'
import type { UploadedImage } from '../storage'
import type { ChangeReason, LeafsetAction, LeafsetHandle, LeafsetProps } from './types'
import { defaultLabels } from './constants'
import { useEditor } from './hooks/useEditor'
import { Canvas } from './Canvas'
import { Palette, PaletteDragOverlay } from './Palette'
import { Toolbar } from './Toolbar'
import { Inspector } from './Inspector'
import { downloadFile, printHtml } from './utils/print'
import { themeToStyle } from './utils/theme'
import { escapeAttribute, fileToDataUrl } from './shared/utils'

const MIN_ZOOM = 0.25
const MAX_ZOOM = 2

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'document'

/** Fit the page inside the viewport on both axes: a wide window must not push
 *  the bottom of the page out of sight. */
const fitScale = (viewport: HTMLElement, size: { widthPx: number; heightPx: number }) =>
  Math.min(
    Math.max(320, viewport.clientWidth - 96) / size.widthPx,
    Math.max(240, viewport.clientHeight - 88) / size.heightPx
  )

export const Leafset = forwardRef<LeafsetHandle, LeafsetProps>(function Leafset(props, ref) {
  const labels = { ...defaultLabels, ...props.labels }
  const readOnly = Boolean(props.readOnly)
  const blocks = props.blocks ?? []
  const pageSizes = props.pageSizes ?? (['a4', 'letter', 'legal'] as PageSizeName[])

  const editor = useEditor({
    value: props.value,
    defaultValue: props.defaultValue,
    onChange: props.onChange
  })
  const doc = editor.document

  // ---------------------------------------------------------------- ui state
  const [internalSelection, setInternalSelection] = useState<string | null>(
    props.defaultSelection ?? null
  )
  const selectedId = props.selection !== undefined ? props.selection : internalSelection

  const [internalZoom, setInternalZoom] = useState(props.defaultZoom ?? 1)
  const [autoFit, setAutoFit] = useState(true)
  const zoom = props.zoom !== undefined ? props.zoom : internalZoom

  const [guides, setGuides] = useState<Guide[]>([])
  const [dragging, setDragging] = useState<BlockDefinition | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<{
    text: string
    tone: 'ok' | 'error'
    action?: { label: string; onClick: () => void }
  } | null>(null)
  const [loadedBlocks, setLoadedBlocks] = useState<BlockDefinition[]>([])
  const savedBlocks = props.savedBlocks !== undefined ? props.savedBlocks : loadedBlocks
  const [savedIds, setSavedIds] = useState<string[]>([])

  const markSaved = useCallback((blockId: string, saved: boolean) => {
    setSavedIds(previous =>
      saved ? [...new Set([...previous, blockId])] : previous.filter(id => id !== blockId)
    )
  }, [])

  const undoRef = useRef(editor.undo)
  undoRef.current = editor.undo

  const redoRef = useRef(editor.redo)
  redoRef.current = editor.redo

  const rootRef = useRef<HTMLDivElement>(null)
  const touchedRef = useRef(false)
  const viewportRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const gestureRef = useRef<string | null>(null)
  const markupGestureRef = useRef(false)
  const pointerRef = useRef<{ x: number; y: number } | null>(null)
  const zoomRef = useRef(zoom)
  zoomRef.current = zoom

  // dnd-kit's `delta` follows the dragged node, which moves when the palette
  // auto-scrolls. Track the pointer itself so a drop lands under the cursor.
  useEffect(() => {
    const track = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY }
    }
    window.addEventListener('pointermove', track, true)
    return () => window.removeEventListener('pointermove', track, true)
  }, [])

  const size = resolvePageSize(doc.pageSize)

  const emit = useCallback(
    (action: LeafsetAction) => {
      props.onAction?.(action)
    },
    [props.onAction]
  )

  const showToast = useCallback(
    (text: string, tone: 'ok' | 'error', action?: { label: string; onClick: () => void }) => {
      setToast({ text, tone, action })
    },
    []
  )

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), toast.action ? 6000 : 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const reportError = useCallback(
    (operation: string, error: unknown, silent = false) => {
      const normalised = error instanceof Error ? error : new Error(String(error))
      if (!silent) showToast(normalised.message, 'error')
      emit({ type: 'storage.error', operation, error: normalised })
      props.onError?.(normalised, operation)
    },
    [emit, props.onError, showToast]
  )

  // ------------------------------------------------------------- saved blocks
  useEffect(() => {
    if (props.savedBlocks !== undefined) return
    if (!props.storage?.listBlocks) return
    let cancelled = false
    props.storage
      .listBlocks()
      .then(list => {
        if (!cancelled) setLoadedBlocks(list)
      })
      .catch(error => {
        if (!cancelled) reportError('listBlocks', error, true)
      })
    return () => {
      cancelled = true
    }
  }, [props.storage, props.savedBlocks, reportError])

  const setSavedBlocks = useCallback(
    (next: BlockDefinition[]) => {
      if (props.savedBlocks === undefined) setLoadedBlocks(next)
      props.onSavedBlocksChange?.(next)
    },
    [props.savedBlocks, props.onSavedBlocksChange]
  )

  // ------------------------------------------------------------- state setters
  const select = useCallback(
    (blockId: string | null) => {
      if (props.selection === undefined) setInternalSelection(blockId)
      props.onSelectionChange?.(blockId)
      emit({ type: 'block.select', blockId })
    },
    [props.selection, props.onSelectionChange, emit]
  )

  const applyZoom = useCallback(
    (next: number, silent = false) => {
      const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(next.toFixed(2))))
      if (Math.abs(clamped - zoomRef.current) < 0.005) return
      zoomRef.current = clamped
      if (props.zoom === undefined) setInternalZoom(clamped)
      props.onZoomChange?.(clamped)
      if (!silent) emit({ type: 'zoom.change', zoom: clamped })
    },
    [props.zoom, props.onZoomChange, emit]
  )

  const changeZoom = useCallback(
    (next: number) => {
      setAutoFit(false)
      applyZoom(next)
    },
    [applyZoom]
  )

  const fitZoom = useCallback(() => {
    setAutoFit(true)
    const viewport = viewportRef.current
    if (!viewport) return
    applyZoom(fitScale(viewport, { widthPx: size.widthPx, heightPx: size.heightPx }))
  }, [applyZoom, size.widthPx, size.heightPx])

  // Keep the page fitted while the panel is resized, until the user zooms.
  useEffect(() => {
    if (!autoFit || props.zoom !== undefined) return
    const viewport = viewportRef.current
    if (!viewport) return
    const fit = () => {
      applyZoom(fitScale(viewport, { widthPx: size.widthPx, heightPx: size.heightPx }), true)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [autoFit, props.zoom, size.widthPx, size.heightPx, applyZoom])

  // ---------------------------------------------------------------- mutations
  const applyDocument = useCallback(
    (next: LeafsetDocument, reason: ChangeReason) => {
      editor.setDocument(next)
      emit({ type: 'document.change', reason, document: next })
      props.onDocumentCommit?.(next)
      return next
    },
    [editor, emit, props.onDocumentCommit]
  )

  const placeBlock = useCallback(
    (
      definition: BlockDefinition,
      target?: { pageId?: string; x?: number; y?: number }
    ): { block: Block; pageId: string; document: LeafsetDocument } | null => {
      if (readOnly) return null
      const current = editor.getDocument()
      const page =
        current.pages.find(candidate => candidate.id === target?.pageId) ??
        current.pages[current.pages.length - 1]
      if (!page) return null
      if (props.canAddBlock && !props.canAddBlock(definition, page.id)) return null

      const width = definition.defaultWidth ?? 360
      const height = definition.defaultHeight
      const x = target?.x ?? (size.widthPx - width) / 2
      const y = target?.y ?? 72 + page.blocks.length * 16

      const block: Block = {
        id: uid('b'),
        type: definition.type ?? 'html',
        html: definition.html,
        data: {
          name: definition.name,
          category: definition.category,
          ...definition.data
        },
        x: Math.round(Math.max(0, Math.min(x, size.widthPx - width))),
        y: Math.round(Math.max(0, Math.min(y, size.heightPx - (height ?? 0)))),
        width: definition.defaultWidth,
        height: definition.defaultHeight
      }

      const next = applyDocument(insertBlock(current, page.id, block), 'add-block')
      select(block.id)
      props.onBlockAdd?.(block, page.id, next)
      emit({ type: 'block.add', block, pageId: page.id, document: next })
      return { block, pageId: page.id, document: next }
    },
    [readOnly, editor, size.widthPx, size.heightPx, props.canAddBlock, props.onBlockAdd, applyDocument, select, emit]
  )

  const addFromDefinition = useCallback(
    (definition: BlockDefinition) => {
      placeBlock(definition)
    },
    [placeBlock]
  )

  /** A blank block to start from: write the markup in the inspector, then save it. */
  const createBlankBlock = useCallback(() => {
    placeBlock({
      id: uid('blank'),
      name: 'New block',
      category: 'Custom',
      html: '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;border:1px dashed #C9C1B4;border-radius:6px;padding:8px;text-align:center;font:400 11px/1.5 -apple-system, \'Segoe UI\', Arial, sans-serif;color:#857E74">Empty block. Write its markup in the inspector.</div>',
      defaultWidth: 320,
      defaultHeight: 90
    })
  }, [placeBlock])

  const patchBlock = useCallback(
    (blockId: string, patch: Partial<Block>) => {
      const current = editor.getDocument()
      const next = patchDocumentBlock(current, blockId, patch)
      if (next === current) return
      applyDocument(next, 'update-block')
      props.onBlockUpdate?.(blockId, patch, next)
      emit({ type: 'block.update', blockId, patch, document: next })
      markSaved(blockId, false)
    },
    [editor, applyDocument, props.onBlockUpdate, emit, markSaved]
  )

  const removeBlockById = useCallback(
    (blockId: string) => {
      const current = editor.getDocument()
      const next = applyDocument(dropBlock(current, blockId), 'remove-block')
      if (selectedId === blockId) select(null)
      markSaved(blockId, false)
      props.onBlockRemove?.(blockId, next)
      emit({ type: 'block.remove', blockId, document: next })
      showToast(labels.blockDeleted, 'ok', {
        label: labels.undoAction,
        onClick: () => undoRef.current()
      })
    },
    [editor, applyDocument, selectedId, select, markSaved, props.onBlockRemove, emit, showToast, labels]
  )

  const duplicateBlockById = useCallback(
    (blockId: string) => {
      const current = editor.getDocument()
      const result = copyBlock(current, blockId)
      const next = applyDocument(result.document, 'duplicate-block')
      if (result.block) select(result.block.id)
      emit({ type: 'block.duplicate', blockId, copy: result.block, document: next })
    },
    [editor, applyDocument, select, emit]
  )

  const restack = useCallback(
    (blockId: string, where: 'front' | 'back') => {
      const current = editor.getDocument()
      const next = applyDocument(restackBlock(current, blockId, where), 'reorder-block')
      emit({ type: 'block.reorder', blockId, where, document: next })
    },
    [editor, applyDocument, emit]
  )

  const toggleLock = useCallback(
    (blockId: string) => {
      const current = editor.getDocument()
      const found = findBlock(current, blockId)
      if (!found) return
      const locked = !found.block.locked
      const next = applyDocument(patchDocumentBlock(current, blockId, { locked }), 'lock-block')
      emit({ type: 'block.lock', blockId, locked, document: next })
    },
    [editor, applyDocument, emit]
  )

  const addPage = useCallback(() => {
    const current = editor.getDocument()
    const page = createPage()
    const next = applyDocument(appendPage(current, undefined, page), 'add-page')
    props.onPageAdd?.(page.id, next.pages.length - 1, next)
    emit({ type: 'page.add', pageId: page.id, index: next.pages.length - 1, document: next })
  }, [editor, applyDocument, props.onPageAdd, emit])

  const duplicatePage = useCallback(
    (pageId: string) => {
      const current = editor.getDocument()
      const next = applyDocument(copyPage(current, pageId), 'duplicate-page')
      const copy = next.pages.find(candidate => !current.pages.some(page => page.id === candidate.id))
      if (copy) emit({ type: 'page.duplicate', pageId, copyId: copy.id, document: next })
    },
    [editor, applyDocument, emit]
  )

  const removePage = useCallback(
    (pageId: string) => {
      const current = editor.getDocument()
      if (current.pages.length <= 1) return
      const next = applyDocument(dropPage(current, pageId), 'remove-page')
      props.onPageRemove?.(pageId, next)
      emit({ type: 'page.remove', pageId, document: next })
    },
    [editor, applyDocument, props.onPageRemove, emit]
  )

  const movePage = useCallback(
    (from: number, to: number) => {
      const current = editor.getDocument()
      if (to < 0 || to >= current.pages.length) return
      const next = applyDocument(shiftPage(current, from, to), 'move-page')
      emit({ type: 'page.move', from, to, document: next })
    },
    [editor, applyDocument, emit]
  )

  const changePageSize = useCallback(
    (pageSize: PageSize) => {
      const current = editor.getDocument()
      const next = applyDocument(applyPageSize(current, pageSize), 'page-size')
      emit({ type: 'page.size', pageSize, document: next })
    },
    [editor, applyDocument, emit]
  )

  // ------------------------------------------------------------------ gestures
  const beginGesture = useCallback(() => editor.beginGesture(), [editor])

  const liveMove = useCallback(
    (blockId: string, patch: Partial<Block>) => {
      gestureRef.current = blockId
      editor.liveDocument(current => patchDocumentBlock(current, blockId, patch))
    },
    [editor]
  )

  const endGesture = useCallback(() => {
    const blockId = gestureRef.current
    gestureRef.current = null
    editor.endGesture()
    const next = editor.getDocument()
    if (!blockId) return
    const found = findBlock(next, blockId)
    if (!found) return
    props.onBlockUpdate?.(blockId, { ...found.block }, next)
    emit({ type: 'block.update', blockId, patch: { ...found.block }, document: next })
    props.onDocumentCommit?.(next)
    markSaved(blockId, false)
  }, [editor, props.onBlockUpdate, props.onDocumentCommit, emit, markSaved])

  // --- custom block editor (renderBlockEditor) -----------------------------
  const startMarkupEdit = useCallback(() => {
    if (markupGestureRef.current) return
    markupGestureRef.current = true
    editor.beginGesture()
  }, [editor])

  const commitMarkupEdit = useCallback(
    (blockId: string) => {
      if (!markupGestureRef.current) return
      markupGestureRef.current = false
      editor.endGesture()
      const next = editor.getDocument()
      const found = findBlock(next, blockId)
      if (!found) return
      props.onBlockUpdate?.(blockId, { ...found.block }, next)
      emit({ type: 'block.update', blockId, patch: { ...found.block }, document: next })
      props.onDocumentCommit?.(next)
    },
    [editor, props.onBlockUpdate, props.onDocumentCommit, emit]
  )

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>, block: Block) => {
      const step = event.shiftKey ? 10 : 1
      const current = editor.getDocument()
      const bounds = resolvePageSize(current.pageSize)

      const nudge = (dx: number, dy: number) => {
        event.preventDefault()
        const x = Math.max(0, Math.min(block.x + dx, bounds.widthPx - (block.width ?? 0)))
        const y = Math.max(0, Math.min(block.y + dy, bounds.heightPx - (block.height ?? 0)))
        patchBlock(block.id, { x: Math.round(x), y: Math.round(y) })
      }

      switch (event.key) {
        case 'ArrowLeft':
          return nudge(-step, 0)
        case 'ArrowRight':
          return nudge(step, 0)
        case 'ArrowUp':
          return nudge(0, -step)
        case 'ArrowDown':
          return nudge(0, step)
        case 'Delete':
        case 'Backspace':
          event.preventDefault()
          return removeBlockById(block.id)
        case 'Escape':
          return select(null)
        case 'd':
        case 'D':
          if (event.metaKey || event.ctrlKey) {
            event.preventDefault()
            duplicateBlockById(block.id)
          }
          return
        default:
          return
      }
    },
    [editor, patchBlock, removeBlockById, select, duplicateBlockById]
  )

  // --------------------------------------------------------------------- dnd
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const definition = event.active.data.current?.definition as BlockDefinition | undefined
    setDragging(definition ?? null)
  }, [])

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setDragging(null)
      const definition = event.active.data.current?.definition as BlockDefinition | undefined
      if (!definition) return

      const activator = event.activatorEvent as PointerEvent | undefined
      const point =
        pointerRef.current ??
        (activator && typeof activator.clientX === 'number'
          ? { x: activator.clientX, y: activator.clientY }
          : null)
      if (!point) return

      const { x, y } = point
      const pageElement = document
        .elementsFromPoint(x, y)
        .map(element => element.closest('[data-page-id]'))
        .find(Boolean) as HTMLElement | undefined
      if (!pageElement) return

      const rect = pageElement.getBoundingClientRect()
      const scale = rect.width / size.widthPx || 1
      const localX = (x - rect.left) / scale
      const localY = (y - rect.top) / scale
      const width = definition.defaultWidth ?? 360
      const height = definition.defaultHeight ?? 60

      placeBlock(definition, {
        pageId: pageElement.dataset.pageId,
        x: localX - width / 2,
        y: localY - height / 2
      })
    },
    [placeBlock, size.widthPx]
  )

  // ------------------------------------------------------------------ storage
  const saveBlockToLibrary = useCallback(
    async (blockId: string) => {
      const current = editor.getDocument()
      const found = findBlock(current, blockId)
      if (!found) return
      if (!props.storage?.saveBlock) {
        showToast(labels.noStorage, 'error')
        return
      }

      const definition: BlockDefinition = {
        id: uid('saved'),
        name:
          (found.block.data?.name as string | undefined) ??
          (found.block.type && found.block.type !== 'html' ? found.block.type : 'Block'),
        category: (found.block.data?.category as string | undefined) ?? 'Saved',
        html: found.block.html,
        type: found.block.type,
        data: found.block.data,
        defaultWidth: found.block.width,
        defaultHeight: found.block.height
      }

      try {
        const stored = await props.storage.saveBlock(definition)
        setSavedBlocks([...savedBlocks.filter(candidate => candidate.id !== stored.id), stored])
        markSaved(blockId, true)
        showToast(labels.savedBlock, 'ok')
        props.onBlockSaved?.(stored)
        emit({ type: 'block.save', blockId, definition: stored, document: current })
      } catch (error) {
        reportError('saveBlock', error)
      }
    },
    [editor, props.storage, props.onBlockSaved, savedBlocks, setSavedBlocks, showToast, labels, emit, reportError]
  )

  const deleteSavedBlock = useCallback(
    async (definitionId: string) => {
      if (!props.storage?.deleteBlock) return
      try {
        await props.storage.deleteBlock(definitionId)
        setSavedBlocks(savedBlocks.filter(candidate => candidate.id !== definitionId))
        props.onBlockDeleted?.(definitionId)
        emit({ type: 'block.delete-saved', definitionId })
      } catch (error) {
        reportError('deleteBlock', error)
      }
    },
    [props.storage, props.onBlockDeleted, savedBlocks, setSavedBlocks, emit, reportError]
  )

  const insertImage = useCallback(
    async (file: File) => {
      let image: UploadedImage
      setBusy(true)
      try {
        if (props.onUploadImage) image = await props.onUploadImage(file)
        else if (props.storage?.uploadImage) image = await props.storage.uploadImage(file)
        else image = { url: await fileToDataUrl(file), size: file.size }
      } catch (error) {
        setBusy(false)
        reportError('uploadImage', error)
        return
      }
      setBusy(false)

      const placed = placeBlock({
        id: uid('image'),
        name: file.name || 'Image',
        category: 'Media',
        html: `<img src="${escapeAttribute(image.url)}" alt="" style="display:block;width:100%;height:100%;object-fit:contain" />`,
        defaultWidth: 320,
        defaultHeight: 200
      })
      if (!placed) return
      showToast(labels.imageInserted, 'ok')
      props.onImageAdded?.(placed.block, image, placed.document)
      emit({ type: 'image.add', block: placed.block, image, document: placed.document })
    },
    [props.onUploadImage, props.storage, props.onImageAdded, placeBlock, showToast, labels, emit, reportError]
  )

  const handleFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (file) await insertImage(file)
    },
    [insertImage]
  )

  // ------------------------------------------------------------------ outputs
  const buildHtml = useCallback(
    (options?: { title?: string; merge?: TemplateData }) =>
      serializeDocument(editor.getDocument(), {
        merge: options?.merge ?? props.merge,
        title: options?.title ?? props.name ?? 'Document'
      }),
    [editor, props.merge, props.name]
  )

  const baseName = () =>
    slugify(props.name ?? (editor.getDocument().meta?.title as string | undefined) ?? 'document')

  const handlePrint = useCallback(() => {
    const html = buildHtml()
    emit({ type: 'print', html, document: editor.getDocument() })
    if (props.onPrint) {
      props.onPrint(html, editor.getDocument())
      return
    }
    void printHtml(html, { title: props.name })
  }, [buildHtml, emit, editor, props.onPrint, props.name])

  const handleExportHtml = useCallback(() => {
    const html = buildHtml()
    emit({ type: 'export.html', html, document: editor.getDocument() })
    if (props.onExportHtml) {
      props.onExportHtml(html, editor.getDocument())
      return
    }
    downloadFile(`${baseName()}.html`, html)
  }, [buildHtml, emit, editor, props.onExportHtml])

  const handleExportJson = useCallback(() => {
    const current = editor.getDocument()
    emit({ type: 'export.json', document: current })
    if (props.onExportJson) {
      props.onExportJson(current)
      return
    }
    downloadFile(`${baseName()}.json`, JSON.stringify(current, null, 2), 'application/json')
  }, [editor, emit, props.onExportJson])

  // -------------------------------------------------------------- imperatives
  useImperativeHandle(ref, () => ({
    getDocument: () => editor.getDocument(),
    getHtml: options => buildHtml(options),
    setDocument: next => editor.load(next),
    print: () => handlePrint(),
    exportHtml: () => handleExportHtml(),
    exportJson: () => handleExportJson(),
    addBlock: (definition, target) => {
      placeBlock(definition, target)
    },
    removeBlock: blockId => removeBlockById(blockId),
    select: blockId => select(blockId),
    insertImage: async file => {
      await insertImage(file)
    },
    undo: () => editor.undo(),
    redo: () => editor.redo(),
    saveDocument: async name => {
      if (!props.storage?.saveDocument) return null
      try {
        return await props.storage.saveDocument({
          name: name ?? props.name ?? 'Document',
          document: editor.getDocument()
        })
      } catch (error) {
        reportError('saveDocument', error)
        return null
      }
    }
  }))

  // Undo and redo listen on the window, because focus goes to <body> as soon as
  // the focused block is deleted, which is exactly when undo is wanted. A flag
  // keeps the shortcut scoped to the editor the user last touched.
  useEffect(() => {
    const isInside = (target: EventTarget | null) =>
      Boolean(rootRef.current && target instanceof Node && rootRef.current.contains(target))

    const track = (event: Event) => {
      touchedRef.current = isInside(event.target)
    }

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || !touchedRef.current) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      const key = event.key.toLowerCase()
      if (key === 'z') {
        event.preventDefault()
        if (event.shiftKey) redoRef.current()
        else undoRef.current()
      } else if (key === 'y') {
        event.preventDefault()
        redoRef.current()
      }
    }

    document.addEventListener('pointerdown', track, true)
    document.addEventListener('focusin', track, true)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', track, true)
      document.removeEventListener('focusin', track, true)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  // ------------------------------------------------------------------- render
  const selected = selectedId ? findBlock(doc, selectedId)?.block ?? null : null
  const canSave = Boolean(props.storage?.saveBlock)
  const showPalette = props.showPalette ?? !readOnly

  return (
    <div
      ref={rootRef}
      className={['leafset', props.className].filter(Boolean).join(' ')}
      style={{ ...themeToStyle(props.theme), ...props.style }}
      data-readonly={readOnly || undefined}
    >
      {props.showToolbar !== false && (
        <Toolbar
          pageSize={doc.pageSize}
          pageSizes={pageSizes}
          zoom={zoom}
          labels={labels}
          canUndo={editor.canUndo}
          canRedo={editor.canRedo}
          readOnly={readOnly}
          onPageSize={changePageSize}
          onAddPage={addPage}
          onUndo={editor.undo}
          onRedo={editor.redo}
          onZoomIn={() => changeZoom(zoom + 0.1)}
          onZoomOut={() => changeZoom(zoom - 0.1)}
          onZoomFit={fitZoom}
          onPrint={handlePrint}
          onExportHtml={handleExportHtml}
          onExportJson={handleExportJson}
        />
      )}

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setDragging(null)}
      >
        <div className="ls-body">
          {showPalette && (
            <Palette
              blocks={blocks}
              saved={savedBlocks}
              labels={labels}
              canUpload={!readOnly}
              canCreate={!readOnly}
              canDeleteSaved={Boolean(props.storage?.deleteBlock)}
              busy={busy}
              onAdd={addFromDefinition}
              onCreate={createBlankBlock}
              onDeleteSaved={deleteSavedBlock}
              onUpload={() => fileInputRef.current?.click()}
            />
          )}

          <Canvas
            document={doc}
            size={size}
            zoom={zoom}
            selectedId={selectedId}
            readOnly={readOnly}
            merge={props.merge ?? {}}
            labels={labels}
            guides={guides}
            canSave={canSave}
            isSaved={selectedId ? savedIds.includes(selectedId) : false}
            viewportRef={viewportRef}
            renderBlock={props.renderBlock}
            onSelect={select}
            onBegin={beginGesture}
            onLive={liveMove}
            onCommit={endGesture}
            onGuides={setGuides}
            onKeyDown={handleKeyDown}
            onAddPage={addPage}
            onDuplicatePage={duplicatePage}
            onRemovePage={removePage}
            onMovePage={movePage}
            onDuplicateBlock={duplicateBlockById}
            onRemoveBlock={removeBlockById}
            onReorderBlock={restack}
            onToggleLock={toggleLock}
            onSaveBlock={saveBlockToLibrary}
          />

          {props.showInspector !== false && (
            <Inspector
              block={selected}
              labels={labels}
              canSave={canSave}
              isSaved={selectedId ? savedIds.includes(selectedId) : false}
              readOnly={readOnly}
              editorSlot={
                props.renderBlockEditor && selected ? (
                  <div className="ls-block-editor">
                    {props.renderBlockEditor({
                      block: selected,
                      pageIndex: findBlock(doc, selected.id)?.pageIndex ?? 0,
                      onChange: patch => {
                        startMarkupEdit()
                        editor.liveDocument(current =>
                          patchDocumentBlock(current, selected.id, patch)
                        )
                      },
                      onCommit: () => commitMarkupEdit(selected.id),
                      onClose: () => select(null)
                    })}
                  </div>
                ) : undefined
              }
              onPatch={patch => selected && patchBlock(selected.id, patch)}
              onDuplicate={() => selected && duplicateBlockById(selected.id)}
              onRemove={() => selected && removeBlockById(selected.id)}
              onSave={() => selected && void saveBlockToLibrary(selected.id)}
              onToggleLock={() => selected && toggleLock(selected.id)}
            />
          )}
        </div>

        <DragOverlay dropAnimation={{ duration: 160, easing: 'cubic-bezier(.2,.8,.2,1)' }}>
          <PaletteDragOverlay definition={dragging} />
        </DragOverlay>
      </DndContext>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />

      {toast && (
        <div className={`ls-toast ${toast.tone === 'error' ? 'is-error' : ''}`} role="status">
          <span>{toast.text}</span>
          {toast.action && (
            <button
              type="button"
              className="ls-toast-action"
              onClick={() => {
                toast.action?.onClick()
                setToast(null)
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
})
