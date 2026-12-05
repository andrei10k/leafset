import type { BlockDefinition } from '../editor/types'
import type { LeafsetDocument } from '../document'

export interface UploadedImage {
  url: string
  width?: number
  height?: number
  /** Bytes, when the adapter knows them. */
  size?: number
}

export interface SavedDocument {
  id: string
  name: string
  document: LeafsetDocument
  updatedAt: string
}

export interface SaveDocumentInput {
  id?: string
  name: string
  document: LeafsetDocument
}

/**
 * Everything optional: pass only what your app supports, the UI hides the
 * rest. With no storage at all leafset still works, nothing is persisted.
 */
export interface LeafsetStorage {
  /** Reusable blocks shown under "Saved" in the palette. */
  listBlocks?(): Promise<BlockDefinition[]>
  saveBlock?(block: BlockDefinition): Promise<BlockDefinition>
  deleteBlock?(id: string): Promise<void>
  /** Upload a file and return a URL usable as an <img src>. */
  uploadImage?(file: File): Promise<UploadedImage>
  listDocuments?(): Promise<SavedDocument[]>
  saveDocument?(input: SaveDocumentInput): Promise<SavedDocument>
  deleteDocument?(id: string): Promise<void>
}
