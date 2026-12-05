/**
 * Prints a serialized document through the browser's own print pipeline.
 * The user picks "Save as PDF" in the dialog, so no PDF library is needed.
 */
export interface PrintOptions {
  title?: string
  /** Called once the print dialog closes (best effort). */
  onDone?: () => void
}

export function printHtml(html: string, options: PrintOptions = {}): Promise<void> {
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('printHtml requires a browser environment'))
  }

  return new Promise(resolve => {
    const frame = document.createElement('iframe')
    frame.setAttribute('aria-hidden', 'true')
    frame.style.cssText =
      'position:fixed;left:-10000px;top:0;width:1px;height:1px;border:0;visibility:hidden;'

    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      frame.remove()
      options.onDone?.()
      resolve()
    }

    frame.onload = async () => {
      const doc = frame.contentDocument
      const win = frame.contentWindow
      if (!doc || !win) return finish()

      if (options.title) doc.title = options.title

      try {
        await (doc as Document & { fonts?: FontFaceSet }).fonts?.ready
      } catch {
        /* fonts are best effort */
      }

      await Promise.all(
        Array.from(doc.images).map(image =>
          typeof image.decode === 'function' ? image.decode().catch(() => undefined) : undefined
        )
      )

      win.addEventListener('afterprint', finish, { once: true })
      win.focus()
      win.print()
      // Safari and some embedded browsers never fire afterprint.
      window.setTimeout(finish, 60_000)
    }

    frame.srcdoc = html
    document.body.appendChild(frame)
  })
}

/** Opens the exported HTML in a new tab. Handy for eyeballing or saving as PDF. */
export function openHtmlPreview(html: string): void {
  if (typeof window === 'undefined') return
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener,noreferrer')
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export function downloadFile(filename: string, contents: string, type = 'text/html'): void {
  if (typeof window === 'undefined') return
  const url = URL.createObjectURL(new Blob([contents], { type: `${type};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
