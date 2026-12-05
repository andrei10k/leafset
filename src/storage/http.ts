import type { BlockDefinition } from '../editor/types'
import type { LeafsetStorage, SavedDocument, SaveDocumentInput, UploadedImage } from './types'

export interface HttpStorageOptions {
  /** Base URL of your API, e.g. `https://api.example.com/leafset`. */
  baseUrl: string
  /** Static or dynamic headers, typically your auth token. */
  headers?: Record<string, string> | (() => Record<string, string>)
  credentials?: RequestCredentials
  paths?: {
    blocks?: string
    documents?: string
    uploads?: string
  }
  fetchImpl?: typeof fetch
}

const trim = (value: string) => value.replace(/\/+$/, '')

/**
 * The contract the bundled example server implements:
 *
 *   GET    {base}/blocks            -> BlockDefinition[]
 *   POST   {base}/blocks            <- BlockDefinition  -> BlockDefinition
 *   DELETE {base}/blocks/:id
 *   POST   {base}/uploads           <- raw file body    -> { url, width?, height? }
 *   GET    {base}/documents         -> SavedDocument[]
 *   POST   {base}/documents         <- { id?, name, document } -> SavedDocument
 *   DELETE {base}/documents/:id
 */
export function createHttpStorage(options: HttpStorageOptions): LeafsetStorage {
  const base = trim(options.baseUrl)
  const paths = { blocks: '/blocks', documents: '/documents', uploads: '/uploads', ...options.paths }
  const doFetch = options.fetchImpl ?? fetch

  const request = async (path: string, init: RequestInit = {}) => {
    const extra = typeof options.headers === 'function' ? options.headers() : options.headers
    const response = await doFetch(`${base}${path}`, {
      credentials: options.credentials ?? 'same-origin',
      ...init,
      headers: { ...(init.body ? { 'content-type': 'application/json' } : {}), ...extra, ...init.headers }
    })
    if (!response.ok) {
      const message = await response.text().catch(() => response.statusText)
      throw new Error(`${response.status} ${message || response.statusText}`)
    }
    return response.status === 204 ? null : await response.json()
  }

  return {
    async listBlocks() {
      return (await request(paths.blocks)) as BlockDefinition[]
    },
    async saveBlock(block: BlockDefinition) {
      return (await request(paths.blocks, { method: 'POST', body: JSON.stringify(block) })) as BlockDefinition
    },
    async deleteBlock(id: string) {
      await request(`${paths.blocks}/${encodeURIComponent(id)}`, { method: 'DELETE' })
    },
    async uploadImage(file: File): Promise<UploadedImage> {
      const response = await doFetch(`${base}${paths.uploads}`, {
        method: 'POST',
        credentials: options.credentials ?? 'same-origin',
        headers: { 'content-type': file.type || 'application/octet-stream', 'x-filename': file.name },
        body: file
      })
      if (!response.ok) throw new Error(`Upload failed: ${response.status}`)
      return (await response.json()) as UploadedImage
    },
    async listDocuments() {
      return (await request(paths.documents)) as SavedDocument[]
    },
    async saveDocument(input: SaveDocumentInput) {
      return (await request(paths.documents, {
        method: 'POST',
        body: JSON.stringify(input)
      })) as SavedDocument
    },
    async deleteDocument(id: string) {
      await request(`${paths.documents}/${encodeURIComponent(id)}`, { method: 'DELETE' })
    }
  }
}
