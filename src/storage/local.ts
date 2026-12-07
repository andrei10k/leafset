import type { BlockDefinition } from '../editor/types'
import type { LeafsetStorage, SavedDocument, SaveDocumentInput, UploadedImage } from './types'

export interface LocalStorageOptions {
  /** Key prefix. Change it when several editors live on the same origin. */
  prefix?: string
  /** Reject images above this size. Default 2 MB, localStorage is small. */
  maxImageBytes?: number
}

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const write = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    // A silent failure here would show "saved" and lose the data on reload.
    const full =
      error instanceof DOMException &&
      (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
    throw full
      ? new Error(
          'Browser storage is full. Delete a saved block or document, or keep images out of the library.'
        )
      : error
  }
}

const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the file'))
    reader.readAsDataURL(file)
  })

/**
 * Zero-setup storage: blocks, documents and images live in localStorage.
 * Good for a single browser, a prototype or an offline tool.
 * Images are stored as data URLs, keep them small or plug in an HTTP adapter.
 */
export function createLocalStorage(options: LocalStorageOptions = {}): LeafsetStorage {
  const prefix = options.prefix ?? 'leafset'
  const maxImageBytes = options.maxImageBytes ?? 2 * 1024 * 1024
  const blocksKey = `${prefix}:blocks`
  const documentsKey = `${prefix}:documents`

  return {
    async listBlocks() {
      return read<BlockDefinition[]>(blocksKey, [])
    },
    async saveBlock(block: BlockDefinition) {
      const blocks = read<BlockDefinition[]>(blocksKey, [])
      const exists = blocks.findIndex(candidate => candidate.id === block.id)
      const saved = { ...block, id: block.id || `saved_${Date.now().toString(36)}` }
      if (exists === -1) blocks.push(saved)
      else blocks[exists] = saved
      write(blocksKey, blocks)
      return saved
    },
    async deleteBlock(id: string) {
      const blocks = read<BlockDefinition[]>(blocksKey, []).filter(block => block.id !== id)
      write(blocksKey, blocks)
    },
    async uploadImage(file: File): Promise<UploadedImage> {
      if (file.size > maxImageBytes) {
        throw new Error(
          `Image is ${(file.size / 1024 / 1024).toFixed(1)} MB. Local storage caps at ${(
            maxImageBytes /
            1024 /
            1024
          ).toFixed(0)} MB. Connect a storage adapter that uploads to your server.`
        )
      }
      return { url: await readAsDataUrl(file), size: file.size }
    },
    async listDocuments() {
      return read<SavedDocument[]>(documentsKey, [])
    },
    async saveDocument(input: SaveDocumentInput) {
      const documents = read<SavedDocument[]>(documentsKey, [])
      const saved: SavedDocument = {
        id: input.id ?? `doc_${Date.now().toString(36)}`,
        name: input.name,
        document: input.document,
        updatedAt: new Date().toISOString()
      }
      const index = documents.findIndex(candidate => candidate.id === saved.id)
      if (index === -1) documents.push(saved)
      else documents[index] = saved
      write(documentsKey, documents)
      return saved
    },
    async deleteDocument(id: string) {
      const documents = read<SavedDocument[]>(documentsKey, []).filter(doc => doc.id !== id)
      write(documentsKey, documents)
    }
  }
}
