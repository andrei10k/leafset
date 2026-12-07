import { useCallback, useRef, useState } from 'react'
import { createDocument, type LeafsetDocument } from '../../document'

export interface UseEditorOptions {
  value?: LeafsetDocument
  defaultValue?: LeafsetDocument
  onChange?: (document: LeafsetDocument) => void
  historyLimit?: number
}

export interface EditorApi {
  document: LeafsetDocument
  /** Always up to date, even inside a gesture. */
  getDocument: () => LeafsetDocument
  /** Single step edit, pushed to history. */
  setDocument: (next: LeafsetDocument | ((current: LeafsetDocument) => LeafsetDocument)) => void
  /** Start a continuous gesture (drag, resize, typing). */
  beginGesture: () => void
  /** Update during a gesture, no history entry. */
  liveDocument: (next: LeafsetDocument | ((current: LeafsetDocument) => LeafsetDocument)) => void
  /** Finish a gesture and record one history entry. */
  endGesture: () => void
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  /** Replace the document and clear history. */
  load: (document: LeafsetDocument) => void
}

export function useEditor(options: UseEditorOptions = {}): EditorApi {
  const { value, defaultValue, onChange, historyLimit = 80 } = options
  const [internal, setInternal] = useState<LeafsetDocument>(() => defaultValue ?? createDocument())
  const doc = value ?? internal

  const docRef = useRef(doc)
  docRef.current = doc

  const [past, setPast] = useState<LeafsetDocument[]>([])
  const [future, setFuture] = useState<LeafsetDocument[]>([])
  const gestureBase = useRef<LeafsetDocument | null>(null)

  const publish = useCallback(
    (next: LeafsetDocument) => {
      if (value === undefined) setInternal(next)
      onChange?.(next)
    },
    [value, onChange]
  )

  const setDocument = useCallback(
    (input: LeafsetDocument | ((current: LeafsetDocument) => LeafsetDocument)) => {
      const next = typeof input === 'function' ? input(docRef.current) : input
      if (next === docRef.current) return
      // Read the ref outside the updater: updaters run during the next render,
      // and by then docRef.current already points at `next`.
      const previous = docRef.current
      setPast(history => [...history, previous].slice(-historyLimit))
      setFuture([])
      gestureBase.current = null
      docRef.current = next
      publish(next)
    },
    [historyLimit, publish]
  )

  const beginGesture = useCallback(() => {
    gestureBase.current = docRef.current
  }, [])

  const liveDocument = useCallback(
    (input: LeafsetDocument | ((current: LeafsetDocument) => LeafsetDocument)) => {
      const next = typeof input === 'function' ? input(docRef.current) : input
      if (next === docRef.current) return
      docRef.current = next
      publish(next)
    },
    [publish]
  )

  const endGesture = useCallback(() => {
    const base = gestureBase.current
    gestureBase.current = null
    if (!base || base === docRef.current) return
    setPast(history => [...history, base].slice(-historyLimit))
    setFuture([])
  }, [historyLimit])

  const undo = useCallback(() => {
    if (!past.length) return
    const previous = past[past.length - 1] as LeafsetDocument
    // Capture before mutating the ref. Updaters run during render, so reading
    // docRef.current inside them would pick up the value we are about to set.
    const current = docRef.current
    setPast(history => history.slice(0, -1))
    setFuture(history => [current, ...history])
    gestureBase.current = null
    docRef.current = previous
    publish(previous)
  }, [past, publish])

  const redo = useCallback(() => {
    if (!future.length) return
    const next = future[0] as LeafsetDocument
    const current = docRef.current
    setFuture(history => history.slice(1))
    setPast(history => [...history, current])
    gestureBase.current = null
    docRef.current = next
    publish(next)
  }, [future, publish])

  const load = useCallback(
    (next: LeafsetDocument) => {
      setPast([])
      setFuture([])
      gestureBase.current = null
      docRef.current = next
      publish(next)
    },
    [publish]
  )

  return {
    document: doc,
    getDocument: () => docRef.current,
    setDocument,
    beginGesture,
    liveDocument,
    endGesture,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    load
  }
}
