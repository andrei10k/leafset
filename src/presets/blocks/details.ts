import type { BlockDefinition } from '../../editor/types'
import { INK, LINE, MUTED, SANS, SERIF, SOFT, label } from './tokens'

export const detailsBlocks: BlockDefinition[] = [
  {
    id: 'preset-client-card',
    name: 'Client card',
    category: 'Details',
    description: 'Billed-to panel.',
    defaultWidth: 330,
    defaultHeight: 158,
    html: `<div style="border:1px solid ${LINE};border-radius:6px;padding:17px 18px;font-family:${SANS};background:#fff">
  <div style="${label(MUTED, '9px', '.2em')}">Billed to</div>
  <div style="font-family:${SERIF};font-size:16px;color:${INK};margin-top:9px">{{client-name}}</div>
  <div style="font-size:12px;line-height:1.7;color:${SOFT};margin-top:6px">
    <div>{{client-company}}</div>
    <div>{{client-address}}</div>
    <div>{{client-city}}</div>
    <div style="color:${MUTED};margin-top:4px">{{client-email}}</div>
  </div>
</div>`
  },
  {
    id: 'preset-details-list',
    name: 'Details list',
    category: 'Details',
    description: 'Four label and value rows.',
    defaultWidth: 310,
    defaultHeight: 152,
    html: `<div style="font-family:${SANS}">
  <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid ${LINE}"><span style="${label(MUTED, '9.5px', '.14em')}">Project</span><span style="font-size:12px;color:${INK}">{{project-name}}</span></div>
  <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid ${LINE}"><span style="${label(MUTED, '9.5px', '.14em')}">PO number</span><span style="font-size:12px;color:${INK}">{{po-number}}</span></div>
  <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid ${LINE}"><span style="${label(MUTED, '9.5px', '.14em')}">Issued</span><span style="font-size:12px;color:${INK}">{{invoice-date}}</span></div>
  <div style="display:flex;justify-content:space-between;padding:8px 0"><span style="${label(MUTED, '9.5px', '.14em')}">Due</span><span style="font-size:12px;color:${INK}">{{due-date}}</span></div>
</div>`
  },
  {
    id: 'preset-payment-details',
    name: 'Payment details',
    category: 'Details',
    description: 'Bank transfer instructions.',
    defaultWidth: 360,
    defaultHeight: 126,
    html: `<div style="font-family:${SANS};font-size:12px;line-height:1.75;color:${SOFT}">
  <div style="${label(MUTED, '9px', '.2em')};margin-bottom:9px">Payment</div>
  <div>{{payment-bank}}</div>
  <div><span style="color:${MUTED}">IBAN </span><span style="color:${INK}">{{payment-iban}}</span></div>
  <div><span style="color:${MUTED}">Reference </span><span style="color:${INK}">{{payment-reference}}</span></div>
  <div style="margin-top:7px;color:${MUTED}">{{payment-terms}}</div>
</div>`
  }
]
