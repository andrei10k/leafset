# HTML to PDF

leafset never bundles a PDF engine. It produces one standalone HTML file:

```ts
const html = serializeDocument(document, { merge, title: 'Invoice 14' })
```

That file is the contract. Feed it to whichever renderer fits your stack.

## The default: the browser

`printHtml(html)` prints through a hidden iframe, so the user gets the browser's own
print dialog and can pick **Save as PDF**. No dependencies, no server, exact fidelity.

```ts
import { printHtml } from '@andrei10k/leafset'

await printHtml(serializeDocument(document, { merge }), { title: 'Invoice' })
```

Limits: the user has to press a button, and the dialog's "Headers and footers" option is out
of our control. For invoices you email, render on the server.

## Playwright

Best fidelity on a server. Same engine the user sees.

```ts
import { chromium } from 'playwright'

const browser = await chromium.launch()

export async function toPdf(html: string) {
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
  await page.close()
  return pdf
}
```

`preferCSSPageSize: true` makes the `@page` rule leafset emits the authority on paper size,
so Letter stays Letter.

Run one browser for the process and reuse pages. A document renders in roughly 100 to 400ms.

## Gotenberg

MIT, one Docker container, an HTTP API over Chromium. Good when you do not want to manage a
browser.

```bash
docker run --rm -p 3000:3000 gotenberg/gotenberg:8
```

```bash
curl -o invoice.pdf http://localhost:3000/forms/chromium/convert/html \
  --form files=@invoice.html \
  --form printBackground=true \
  --form marginTop=0 --form marginBottom=0 --form marginLeft=0 --form marginRight=0
```

Gotenberg serves your file as `index.html`. Images with absolute URLs work; local assets must
be uploaded as additional `files` with the same relative paths.

## Hosted renderers

No infrastructure. One request per document.

```ts
// Browserless
await fetch(`https://production-sfo.browserless.io/pdf?token=${TOKEN}`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ html })
})

// PDFShift
await fetch('https://api.pdfshift.io/v3/convert/pdf', {
  method: 'POST',
  headers: { authorization: `Basic ${btoa(`api:${API_KEY}`)}`, 'content-type': 'application/json' },
  body: JSON.stringify({ source: html })
})
```

## WeasyPrint

Lighter and faster, no JavaScript, real CSS Paged Media. Weaker on modern layout: avoid
flexbox-heavy blocks and CSS transforms.

```bash
weasyprint invoice.html invoice.pdf
```

leafset positions blocks with `left` and `top`, never `transform`, which keeps WeasyPrint viable
for simple documents.

## Fidelity checklist

1. **Paper size.** Always pass `preferCSSPageSize` (Playwright) or no margins (Gotenberg), so
   the document's `@page` wins. Mismatched sizes add blank pages.
2. **Backgrounds.** `printBackground: true`. Blocks use solid fills for table headers and callouts.
3. **Fonts.** The built-in blocks use a system stack and Georgia, which every renderer has.
   If you add a web font, embed it (`@font-face` with a base64 `woff2`) or wait for
   `document.fonts.ready` before printing.
4. **Images.** Absolute URLs or data URIs. Relative paths break in any renderer that does not
   receive the original directory.
5. **Wait for load.** `waitUntil: 'networkidle'` plus `document.fonts.ready` covers remote images.

## What not to do

`html2canvas` + `jsPDF` rasterises the page. The text stops being selectable or searchable,
file size explodes, and it breaks at anything above screen resolution. It is not a substitute
for a real print engine.

## A working example

`examples/server` implements the storage contract and a `/pdf` endpoint using Playwright.
Run it with `npm install && npm start` inside that folder.
