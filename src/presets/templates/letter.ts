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
  'body-text':
    'Thank you for meeting us on site last week. The warehouse floor has the two things we look for first: daylight from the north and a structure that does not need to be hidden. We would keep the long view from the entry to the far window intact, and let the new work sit inside it rather than across it. The next step is a measured survey, which we can start within ten days of your go-ahead.',
  'left-title': 'Timeline',
  'left-text': 'Survey in week one, design directions by week three, permit set by week six.',
  'right-title': 'Fees',
  'right-text': 'Design work is billed at a fixed fee of $16,200, invoiced in three stages.',
  'signature-name': 'Nadia Sorensen',
  'signature-role': 'Principal, Northshore Studio'
}

export const letter: LeafsetTemplate = {
  id: 'letter',
  name: 'Letterhead letter',
  description: 'A single page letter with a signature.',
  data,
  document: {
    pageSize: 'letter',
    meta: { title: 'Letter, Belmont loft' },
    pages: [
      {
        id: 'page_letter_1',
        blocks: [
          place('l1', 'preset-letterhead', 56, 48),
          place('l2', 'preset-body-copy', 56, 210, 660, 230),
          place('l3', 'preset-two-columns', 56, 470, 704, 132),
          place('l4', 'preset-signature', 56, 640),
          place('l5', 'preset-footer', 56, 996)
        ]
      }
    ]
  }
}
