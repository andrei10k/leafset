import type { LeafsetDocument, TemplateData } from '../../document'

export interface LeafsetTemplate {
  id: string
  name: string
  description?: string
  document: LeafsetDocument
  /** Sample values for the `{{fields}}` used by the document. */
  data: TemplateData
}
