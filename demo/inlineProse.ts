/**
 * TipTap (and every other WYSIWYG) emits semantic HTML: <p>, <strong>, <h2>.
 * leafset exports blocks as they are stored, with no stylesheet attached, so
 * the design would be lost the moment someone types.
 *
 * This puts the styling back inline, which is the normalisation step you want
 * in `renderBlockEditor`. Styles the editor already wrote (colour, size,
 * alignment) are kept and win over the base rules.
 */
const PROSE: Array<[string, string]> = [
  ['p', 'margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#1B1917'],
  ['h1', 'margin:0 0 10px;font-family:Georgia,serif;font-size:22px;line-height:1.25;font-weight:600;color:#1B1917'],
  ['h2', 'margin:0 0 8px;font-family:Georgia,serif;font-size:18px;line-height:1.3;font-weight:600;color:#1B1917'],
  ['h3', 'margin:0 0 6px;font-family:Georgia,serif;font-size:15px;line-height:1.35;font-weight:600;color:#1B1917'],
  ['ul', 'margin:0 0 8px;padding-left:18px'],
  ['ol', 'margin:0 0 8px;padding-left:18px'],
  ['li', 'margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#1B1917'],
  [
    'blockquote',
    'margin:0 0 10px;padding:2px 0 2px 12px;border-left:2px solid #B4521E;color:#4A443E;font-style:italic'
  ],
  [
    'pre',
    'margin:0 0 10px;padding:10px;border-radius:6px;background:#F6F2EC;font-family:Menlo,Consolas,monospace;font-size:11.5px;line-height:1.5;white-space:pre-wrap'
  ],
  ['a', 'color:#B4521E;text-decoration:underline'],
  ['hr', 'border:0;border-top:1px solid #E3DED6;margin:12px 0'],
  ['img', 'max-width:100%;height:auto'],
  ['strong', 'font-weight:700'],
  ['em', 'font-style:italic']
]

export function inlineProse(html: string): string {
  const template = document.createElement('template')
  template.innerHTML = html

  for (const [selector, base] of PROSE) {
    template.content.querySelectorAll(selector).forEach(element => {
      const own = element.getAttribute('style')
      element.setAttribute('style', own ? `${base};${own}` : base)
    })
  }

  return template.innerHTML
}
