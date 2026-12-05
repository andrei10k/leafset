import type { BlockDefinition } from '../../editor/types'
import { ACCENT, INK, LINE, MUTED, PAPER, SANS, SERIF, SOFT, label } from './tokens'

export const headerBlocks: BlockDefinition[] = [
  {
    id: 'preset-letterhead',
    name: 'Letterhead',
    category: 'Header',
    description: 'Monogram, company name and contact details.',
    defaultWidth: 704,
    defaultHeight: 118,
    html: `<div style="font-family:${SERIF};color:${INK}">
  <div style="display:flex;align-items:flex-start;justify-content:space-between">
    <div style="display:flex;align-items:center">
      <div style="width:46px;height:46px;border-radius:12px;background:${ACCENT};color:#fff;display:flex;align-items:center;justify-content:center;font:600 17px/1 ${SANS};letter-spacing:.02em">{{company-initials}}</div>
      <div style="margin-left:14px">
        <div style="font-size:25px;line-height:1.15;letter-spacing:-.015em">{{company-name}}</div>
        <div style="${label(MUTED, '10px', '.17em')};margin-top:6px">{{company-tagline}}</div>
      </div>
    </div>
    <div style="text-align:right;font:400 11px/1.75 ${SANS};color:${SOFT};padding-top:3px">
      <div>{{company-address}}</div>
      <div>{{company-city}}</div>
      <div style="color:${MUTED}">{{company-email}}</div>
      <div style="color:${MUTED}">{{company-phone}}</div>
    </div>
  </div>
  <div style="height:1px;background:${LINE};margin-top:20px"></div>
</div>`
  },
  {
    id: 'preset-title-band',
    name: 'Title band',
    category: 'Header',
    description: 'Dark band with title and reference numbers.',
    defaultWidth: 704,
    defaultHeight: 112,
    html: `<div style="background:${INK};color:${PAPER};padding:24px 26px;border-radius:5px;font-family:${SANS};display:flex;align-items:flex-end;justify-content:space-between">
  <div>
    <div style="${label('#C9BFAF', '9.5px', '.24em')}">{{document-label}}</div>
    <div style="font-family:${SERIF};font-size:29px;line-height:1.1;margin-top:11px;letter-spacing:-.01em">{{document-title}}</div>
  </div>
  <div style="text-align:right;font-size:11px;line-height:1.8;color:#C9BFAF">
    <div style="color:${PAPER};font-weight:600">{{invoice-number}}</div>
    <div>{{invoice-date}}</div>
    <div>Due {{due-date}}</div>
  </div>
</div>`
  }
]
