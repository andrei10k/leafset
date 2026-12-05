import type { BlockDefinition } from '../../editor/types'
import { ACCENT, INK, MUTED, SANS, SERIF, SOFT, label } from './tokens'

export const textBlocks: BlockDefinition[] = [
  {
    id: 'preset-section-heading',
    name: 'Section heading',
    category: 'Text',
    description: 'Eyebrow, serif title and a short rule.',
    defaultWidth: 704,
    defaultHeight: 84,
    html: `<div style="font-family:${SERIF};color:${INK}">
  <div style="${label(ACCENT)}">{{section-eyebrow}}</div>
  <div style="font-size:23px;line-height:1.25;margin-top:9px;letter-spacing:-.01em">{{section-title}}</div>
  <div style="width:34px;height:2px;background:${ACCENT};margin-top:12px"></div>
</div>`
  },
  {
    id: 'preset-body-copy',
    name: 'Body copy',
    category: 'Text',
    description: 'One paragraph of body text.',
    defaultWidth: 704,
    defaultHeight: 104,
    html: `<p style="font:400 14px/1.7 ${SANS};color:${SOFT};margin:0;max-width:66ch">{{body-text}}</p>`
  },
  {
    id: 'preset-two-columns',
    name: 'Two columns',
    category: 'Text',
    description: 'Two blocks of text side by side.',
    defaultWidth: 704,
    defaultHeight: 132,
    html: `<div style="display:flex;font-family:${SANS};color:${SOFT}">
  <div style="width:48%">
    <div style="${label(MUTED, '9.5px', '.18em')}">{{left-title}}</div>
    <div style="font-size:13px;line-height:1.7;margin-top:9px">{{left-text}}</div>
  </div>
  <div style="width:48%;margin-left:4%">
    <div style="${label(MUTED, '9.5px', '.18em')}">{{right-title}}</div>
    <div style="font-size:13px;line-height:1.7;margin-top:9px">{{right-text}}</div>
  </div>
</div>`
  },
  {
    id: 'preset-bullet-list',
    name: 'Bullet list',
    category: 'Text',
    description: 'List with terracotta markers.',
    defaultWidth: 480,
    defaultHeight: 148,
    html: `<div style="font-family:${SANS};color:${SOFT};font-size:13px;line-height:1.6">
  <div style="display:flex;margin-bottom:9px"><span style="width:6px;height:6px;border-radius:50%;background:${ACCENT};margin:7px 11px 0 0;flex:none"></span><span>{{bullet-1}}</span></div>
  <div style="display:flex;margin-bottom:9px"><span style="width:6px;height:6px;border-radius:50%;background:${ACCENT};margin:7px 11px 0 0;flex:none"></span><span>{{bullet-2}}</span></div>
  <div style="display:flex;margin-bottom:9px"><span style="width:6px;height:6px;border-radius:50%;background:${ACCENT};margin:7px 11px 0 0;flex:none"></span><span>{{bullet-3}}</span></div>
  <div style="display:flex"><span style="width:6px;height:6px;border-radius:50%;background:${ACCENT};margin:7px 11px 0 0;flex:none"></span><span>{{bullet-4}}</span></div>
</div>`
  }
]
