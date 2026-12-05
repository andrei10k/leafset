import type { LeafsetTemplate } from './types'
import { place } from './build'

const data = {
  'company-initials': 'RB',
  'company-name': 'Ridgeline Builders',
  'company-tagline': 'General contracting',
  'company-address': '440 Foundry Road',
  'company-city': 'Boise, ID 83702',
  'company-email': 'accounts@ridgeline.build',
  'company-phone': '+1 208 555 0117',
  'company-legal-name': 'Ridgeline Builders LLC',
  'company-registration': 'Reg. ID 88-4410921 · Licensed GC-2201',
  'client-name': 'Harper Lindqvist',
  'client-company': 'Lindqvist Holdings',
  'client-address': '901 Warm Springs Ave',
  'client-city': 'Boise, ID 83712',
  'client-email': 'harper@lindqvist.co',
  'project-name': 'Warm Springs warehouse fit-out',
  'po-number': 'PO-9912',
  'document-label': 'Invoice',
  'document-title': 'Warm Springs fit-out',
  'invoice-number': 'INV-2026-118',
  'invoice-date': '05 Dec 2026',
  'due-date': '19 Dec 2026',
  'payment-bank': 'Ridgeline Builders · Idaho First Bank',
  'payment-iban': 'US12 3344 5566 7788 99',
  'payment-reference': 'INV-2026-118',
  'payment-terms': 'Net 14. Retainage of 5% invoiced on completion.',
  subtotal: '$42,180.00',
  'tax-label': 'Sales tax (6.0%)',
  tax: '$2,530.80',
  total: '$44,710.80',
  'note-title': 'Change orders',
  'note-text':
    'Change order 03 covers the additional electrical drops requested on 28 November. It is invoiced separately as CO-03.',
  'signature-name': 'Marta Ridgeline',
  'signature-role': 'Contracts manager',
  'client-signature-name': 'Harper Lindqvist',
  items: [
    { description: 'Demolition and disposal', qty: '1', rate: '$8,400.00', amount: '$8,400.00' },
    { description: 'Steel framing and headers', qty: '1', rate: '$15,300.00', amount: '$15,300.00' },
    { description: 'Mechanical rough-in', qty: '1', rate: '$11,280.00', amount: '$11,280.00' },
    { description: 'Electrical, per plan', qty: '1', rate: '$7,200.00', amount: '$7,200.00' }
  ]
}

export const invoiceClassic: LeafsetTemplate = {
  id: 'invoice-classic',
  name: 'Invoice · contractor',
  description: 'Title band, plain table, retainage terms.',
  data,
  document: {
    pageSize: 'letter',
    meta: { title: 'Invoice INV-2026-118' },
    pages: [
      {
        id: 'page_invoice_classic_1',
        blocks: [
          place('b1', 'preset-title-band', 56, 48),
          place('b2', 'preset-client-card', 56, 195),
          place('b3', 'preset-details-list', 450, 195),
          place('b4', 'preset-line-items-plain', 56, 385),
          place('b5', 'preset-payment-details', 56, 660),
          place('b6', 'preset-totals', 460, 660),
          place('b7', 'preset-callout', 56, 850),
          place('b8', 'preset-colophon', 56, 946),
          place('b9', 'preset-footer', 56, 996)
        ]
      }
    ]
  }
}
