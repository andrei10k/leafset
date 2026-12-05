/**
 * TipTap (and every other WYSIWYG) emits semantic HTML: <p>, <strong>, <h2>.
 * leafset exports blocks as they are stored, with no stylesheet attached, so
 * the design would be lost the moment someone types.
 *
 * This helper puts the styling back inline, which is the normalisation step you
 * want in `renderBlockEditor`. Swap it for `juice` if your prose CSS is richer.
 */
const PROSE: Array<[string, string]> = [
  ['p', 'margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#1B1917'],
  ['h2', 'margin:0 0 8px;font-family:Georgia,serif;font-size:18px;line-height:1.3;font-weight:600;color:#1B1917'],
  ['ul', 'margin:0 0 8px;padding-left:18px'],
  ['ol', 'margin:0 0 8px;padding-left:18px'],
  ['li', 'margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#1B1917'],
  ['strong', 'font-weight:700'],
  ['em', 'font-style:italic']
]

export function inlineProse(html: string): string {
  const template = document.createElement('template')
  template.innerHTML = html

  for (const [selector, style] of PROSE) {
    template.content.querySelectorAll(selector).forEach(element => {
      element.setAttribute('style', style)
    })
  }

  return template.innerHTML
}
