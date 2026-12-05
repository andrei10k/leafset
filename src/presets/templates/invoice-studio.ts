import type { LeafsetTemplate } from './types'
import { place } from './build'

const data = {
  'company-initials': 'NS',
  'company-name': 'Northshore Studio',
  'company-tagline': 'Architecture & interiors',
  'company-address': '18 Wexford Lane',
  'company-city': 'Portland, OR 97209',
  'company-email': 'hello@northshore.studio',
  'company-phone': '+1 503 555 0134',
  'client-name': 'Avery Whitfield',
  'client-company': 'Whitfield & Co.',
  'client-address': '2201 SE Belmont St',
  'client-city': 'Portland, OR 97214',
  'client-email': 'avery@whitfield.co',
  'project-name': 'Belmont loft renovation',
  'po-number': 'PO-4471',
  'invoice-number': 'INV-2026-014',
  'invoice-date': '05 Dec 2026',
  'due-date': '04 Jan 2027',
  'payment-bank': 'Northshore Studio · First Cascade Bank',
  'payment-iban': 'US64 0000 1234 5678 90',
  'payment-reference': 'INV-2026-014',
  'payment-terms': 'Net 30. Late payments accrue 1.5% per month.',
  subtotal: '$18,400.00',
  'tax-label': 'Tax (8.5%)',
  tax: '$1,564.00',
  total: '$19,964.00',
  'note-title': 'Timeline',
  'note-text':
    'Site work begins the week of 12 January. The schedule assumes permits are issued by 9 January; delays move the completion date one-for-one.',
  'signature-name': 'Nadia Sorensen',
  'signature-role': 'Principal, Northshore Studio',
  'client-signature-name': 'Avery Whitfield',
  items: [
    { description: 'Design development, 3 weeks', qty: '1', rate: '$7,200.00', amount: '$7,200.00' },
    { description: 'Construction documents and permit set', qty: '1', rate: '$5,400.00', amount: '$5,400.00' },
    { description: 'Millwork detailing, shop drawings', qty: '1', rate: '$3,600.00', amount: '$3,600.00' },
    { description: 'Site visits, four rounds', qty: '4', rate: '$550.00', amount: '$2,200.00' }
  ]
}

export const invoiceStudio: LeafsetTemplate = {
  id: 'invoice-studio',
  name: 'Invoice · studio',
  description: 'Letterhead invoice with a client card and a dark line-item table.',
  data,
  document: {
    pageSize: 'letter',
    meta: { title: 'Invoice INV-2026-014' },
    pages: [
      {
        id: 'page_invoice_studio_1',
        blocks: [
          place('b1', 'preset-letterhead', 56, 48),
          place('b2', 'preset-client-card', 56, 205),
          place('b3', 'preset-details-list', 450, 205),
          place('b4', 'preset-line-items', 56, 400),
          place('b5', 'preset-payment-details', 56, 690),
          place('b6', 'preset-totals', 460, 690),
          place('b7', 'preset-callout', 56, 870),
          place('b8', 'preset-footer', 56, 996)
        ]
      }
    ]
  }
}
