import type { BlockDefinition } from '../../editor/types'
import { ACCENT, INK, LINE, MUTED, PAPER, SANS, SOFT, label } from './tokens'

const CELL = `padding:11px 12px;border-bottom:1px solid ${LINE}`

export const tableBlocks: BlockDefinition[] = [
  {
    id: 'preset-line-items',
    name: 'Line items',
    category: 'Table',
    description: 'Description, quantity, rate and amount. Repeats over `items`.',
    defaultWidth: 704,
    defaultHeight: 250,
    html: `<div style="font-family:${SANS};color:${INK}">
  <table style="width:100%;border-collapse:collapse">
    <thead>
      <tr>
        <th style="text-align:left;padding:10px 12px;background:${INK};color:${PAPER};${label(PAPER, '9px', '.14em')};font-weight:600;width:52%">Description</th>
        <th style="text-align:center;padding:10px 12px;background:${INK};color:${PAPER};${label(PAPER, '9px', '.14em')};font-weight:600;width:10%">Qty</th>
        <th style="text-align:right;padding:10px 12px;background:${INK};color:${PAPER};${label(PAPER, '9px', '.14em')};font-weight:600;width:16%">Rate</th>
        <th style="text-align:right;padding:10px 12px;background:${INK};color:${PAPER};${label(PAPER, '9px', '.14em')};font-weight:600;width:22%">Amount</th>
      </tr>
    </thead>
    <tbody>
      {{#items}}
      <tr>
        <td style="${CELL};font-size:13px;color:${INK}">{{description}}</td>
        <td style="${CELL};font-size:12px;color:${MUTED};text-align:center">{{qty}}</td>
        <td style="${CELL};font-size:12px;color:${MUTED};text-align:right">{{rate}}</td>
        <td style="${CELL};font-size:13px;text-align:right;font-variant-numeric:tabular-nums">{{amount}}</td>
      </tr>
      {{/items}}
      {{^items}}
      <tr><td colspan="4" style="${CELL};font-size:12px;color:${MUTED}">No line items yet.</td></tr>
      {{/items}}
    </tbody>
  </table>
</div>`
  },
  {
    id: 'preset-line-items-plain',
    name: 'Line items, plain',
    category: 'Table',
    description: 'Quieter variant without the dark header.',
    defaultWidth: 704,
    defaultHeight: 220,
    html: `<div style="font-family:${SANS};color:${INK}">
  <table style="width:100%;border-collapse:collapse">
    <thead>
      <tr>
        <th style="text-align:left;padding:0 0 9px;border-bottom:2px solid ${INK};${label(MUTED, '9px', '.14em')};font-weight:600;width:56%">Description</th>
        <th style="text-align:center;padding:0 0 9px;border-bottom:2px solid ${INK};${label(MUTED, '9px', '.14em')};font-weight:600;width:10%">Qty</th>
        <th style="text-align:right;padding:0 0 9px;border-bottom:2px solid ${INK};${label(MUTED, '9px', '.14em')};font-weight:600;width:34%">Amount</th>
      </tr>
    </thead>
    <tbody>
      {{#items}}
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:13px">{{description}}</td>
        <td style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:12px;color:${MUTED};text-align:center">{{qty}}</td>
        <td style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:13px;text-align:right;font-variant-numeric:tabular-nums">{{amount}}</td>
      </tr>
      {{/items}}
      {{^items}}
      <tr><td colspan="3" style="padding:12px 0;border-bottom:1px solid ${LINE};font-size:12px;color:${MUTED}">No line items yet.</td></tr>
      {{/items}}
    </tbody>
  </table>
</div>`
  }
]

export const totalsBlocks: BlockDefinition[] = [
  {
    id: 'preset-totals',
    name: 'Totals',
    category: 'Table',
    description: 'Subtotal, tax and the amount due.',
    defaultWidth: 300,
    defaultHeight: 168,
    html: `<div style="font-family:${SANS}">
  <div style="display:flex;justify-content:space-between;padding:7px 0;font-size:12px;color:${SOFT}"><span>Subtotal</span><span style="font-variant-numeric:tabular-nums;color:${INK}">{{subtotal}}</span></div>
  <div style="display:flex;justify-content:space-between;padding:7px 0;font-size:12px;color:${SOFT}"><span>{{tax-label}}</span><span style="font-variant-numeric:tabular-nums;color:${INK}">{{tax}}</span></div>
  <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;padding-top:12px;border-top:2px solid ${ACCENT}">
    <span style="${label(ACCENT, '9.5px', '.18em')}">Total due</span>
    <span style="font-family:Georgia,serif;font-size:21px;color:${INK};font-variant-numeric:tabular-nums">{{total}}</span>
  </div>
  <div style="margin-top:10px;font-size:11px;line-height:1.6;color:${MUTED}">{{payment-terms}}</div>
</div>`
  }
]
