import type { BlockDefinition } from '../../editor/types'
import { ACCENT, ACCENT_SOFT, INK, LINE, MUTED, SANS, SERIF, SOFT, label } from './tokens'

export const noteBlocks: BlockDefinition[] = [
  {
    id: 'preset-callout',
    name: 'Callout',
    category: 'Notes',
    description: 'Tinted box for a note or a clause.',
    defaultWidth: 704,
    defaultHeight: 96,
    html: `<div style="background:${ACCENT_SOFT};border-left:3px solid ${ACCENT};padding:15px 18px;border-radius:4px;font-family:${SANS}">
  <div style="${label(ACCENT, '9px', '.2em')};margin-bottom:7px">{{note-title}}</div>
  <div style="font-size:12.5px;line-height:1.65;color:${SOFT}">{{note-text}}</div>
</div>`
  },
  {
    id: 'preset-divider',
    name: 'Divider',
    category: 'Notes',
    description: 'Hairline with a short accent segment.',
    defaultWidth: 704,
    defaultHeight: 20,
    html: `<div style="display:flex;align-items:center">
  <div style="width:36px;height:2px;background:${ACCENT}"></div>
  <div style="flex:1;height:1px;background:${LINE};margin-left:10px"></div>
</div>`
  }
]

export const signatureBlocks: BlockDefinition[] = [
  {
    id: 'preset-signature',
    name: 'Signature',
    category: 'Signatures',
    description: 'One signature line with name and role.',
    defaultWidth: 300,
    defaultHeight: 96,
    html: `<div style="font-family:${SANS}">
  <div style="height:38px"></div>
  <div style="border-top:1px solid ${INK};padding-top:9px">
    <div style="font-family:${SERIF};font-size:14px;color:${INK}">{{signature-name}}</div>
    <div style="font-size:11px;color:${MUTED};margin-top:3px">{{signature-role}}</div>
  </div>
</div>`
  },
  {
    id: 'preset-signatures-two',
    name: 'Two signatures',
    category: 'Signatures',
    description: 'Client and contractor, side by side.',
    defaultWidth: 704,
    defaultHeight: 100,
    html: `<div style="display:flex;font-family:${SANS}">
  <div style="width:46%">
    <div style="height:38px"></div>
    <div style="border-top:1px solid ${INK};padding-top:9px">
      <div style="font-family:${SERIF};font-size:14px;color:${INK}">{{client-signature-name}}</div>
      <div style="font-size:11px;color:${MUTED};margin-top:3px">Client signature</div>
    </div>
  </div>
  <div style="width:46%;margin-left:8%">
    <div style="height:38px"></div>
    <div style="border-top:1px solid ${INK};padding-top:9px">
      <div style="font-family:${SERIF};font-size:14px;color:${INK}">{{signature-name}}</div>
      <div style="font-size:11px;color:${MUTED};margin-top:3px">{{signature-role}}</div>
    </div>
  </div>
</div>`
  }
]
