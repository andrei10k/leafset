import type { BlockDefinition } from '../../editor/types'
import { INK, LINE, MUTED, SANS, label } from './tokens'

export const footerBlocks: BlockDefinition[] = [
  {
    id: 'preset-footer',
    name: 'Footer with page numbers',
    category: 'Footer',
    description: 'Company line on the left, `{{page}}` of `{{pages}}` on the right.',
    defaultWidth: 704,
    defaultHeight: 40,
    html: `<div style="border-top:1px solid ${LINE};padding-top:10px;display:flex;justify-content:space-between;font-family:${SANS}">
  <span style="${label(MUTED, '9px', '.16em')}">{{company-name}} · {{company-email}}</span>
  <span style="${label(MUTED, '9px', '.16em')}">Page {{page}} of {{pages}}</span>
</div>`
  },
  {
    id: 'preset-colophon',
    name: 'Colophon',
    category: 'Footer',
    description: 'Small block for legal lines and registration numbers.',
    defaultWidth: 460,
    defaultHeight: 62,
    html: `<div style="font-family:${SANS};font-size:10px;line-height:1.7;color:${MUTED}">
  <div style="color:${INK}">{{company-legal-name}}</div>
  <div>{{company-address}} · {{company-city}}</div>
  <div>{{company-registration}}</div>
</div>`
  }
]

export const mediaBlocks: BlockDefinition[] = [
  {
    id: 'preset-image',
    name: 'Image',
    category: 'Media',
    description: 'An image frame. Upload replaces the placeholder.',
    defaultWidth: 320,
    defaultHeight: 200,
    html: `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;border:1px dashed #C9C1B4;border-radius:6px;font:400 11px/1.5 ${SANS};color:${MUTED};text-align:center;background:#FCFAF6">
  Image placeholder
</div>`
  }
]
