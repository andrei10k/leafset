import type { Block } from '../../document'
import type { LeafsetTemplate } from './types'
import { place } from './build'

const heading = (id: string, x: number, y: number, eyebrow: string, title: string): Block => {
  const block = place(id, 'preset-section-heading', x, y)
  return {
    ...block,
    html: (block.html ?? '')
      .replace('{{section-eyebrow}}', eyebrow)
      .replace('{{section-title}}', title)
  }
}

const data = {
  'company-initials': 'NS',
  'company-name': 'Northshore Studio',
  'company-tagline': 'Architecture & interiors',
  'company-address': '18 Wexford Lane',
  'company-city': 'Portland, OR 97209',
  'company-email': 'hello@northshore.studio',
  'company-phone': '+1 503 555 0134',
  'body-text':
    'The Belmont loft is a 1,240 sq ft renovation of a 1920s warehouse floor. Our proposal covers design development, construction documents, millwork detailing and site review. It assumes the existing structure stays in place and that the permit set is reviewed once, without a second design cycle.',
  'left-title': 'Included',
  'left-text': 'Measured survey, two design directions, one revision round, permit set, millwork drawings, four site visits.',
  'right-title': 'Not included',
  'right-text': 'Structural engineering, acoustic testing, furniture procurement, and permit fees, which are billed at cost.',
  'bullet-1': 'Space planning and two layout options, presented in week two.',
  'bullet-2': 'Material and finish schedule with three alternates per surface.',
  'bullet-3': 'Lighting plan coordinated with the electrical contractor.',
  'bullet-4': 'Weekly written status with photographs from site.',
  'note-title': 'Assumptions',
  'note-text':
    'Pricing holds for 30 days. Work begins once the signed proposal and a 40% deposit are received. Site access is provided by the client during business hours.',
  'signature-name': 'Nadia Sorensen',
  'signature-role': 'Principal, Northshore Studio',
  'client-signature-name': 'Avery Whitfield'
}

export const proposal: LeafsetTemplate = {
  id: 'proposal',
  name: 'Proposal · two pages',
  description: 'A cover page with a wide image, then scope and signatures.',
  data,
  document: {
    pageSize: 'letter',
    meta: { title: 'Proposal, Belmont loft' },
    pages: [
      {
        id: 'page_proposal_1',
        blocks: [
          place('p1a', 'preset-letterhead', 56, 48),
          heading('p1b', 56, 220, 'Proposal', 'Belmont loft renovation'),
          place('p1c', 'preset-body-copy', 56, 330, 660),
          place('p1d', 'preset-image', 56, 470, 704, 300),
          place('p1e', 'preset-footer', 56, 996)
        ]
      },
      {
        id: 'page_proposal_2',
        blocks: [
          heading('p2a', 56, 64, 'Scope', 'What we will deliver'),
          place('p2b', 'preset-bullet-list', 56, 170, 520),
          place('p2c', 'preset-two-columns', 56, 350),
          place('p2d', 'preset-callout', 56, 510),
          place('p2e', 'preset-signatures-two', 56, 640),
          place('p2f', 'preset-footer', 56, 996)
        ]
      }
    ]
  }
}
