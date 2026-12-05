import { invoiceStudio } from './invoice-studio'
import { invoiceClassic } from './invoice-classic'
import { proposal } from './proposal'
import { letter } from './letter'
import type { LeafsetTemplate } from './types'

export const templates: LeafsetTemplate[] = [invoiceStudio, invoiceClassic, proposal, letter]

export function templateById(id: string): LeafsetTemplate | undefined {
  return templates.find(template => template.id === id)
}

export { invoiceStudio, invoiceClassic, proposal, letter }
export type { LeafsetTemplate }
