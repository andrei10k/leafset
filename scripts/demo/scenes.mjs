// The demo script. Narration drives the timing: every scene lasts as long as the
// spoken line plus a short breath, and the actions inside a scene have to fit in
// that window. Cards are full-page HTML, everything else drives the real app.

export const scenes = [
  {
    id: 'open',
    kind: 'card',
    card: 'title',
    gap: 1400,
    narration:
      'This is Leafset: a React editor for documents that have to look right on paper.'
  },
  {
    id: 'page',
    kind: 'app',
    kicker: '01 · A real page',
    caption: 'Letter, A4 or legal. Millimetres, absolute positions, real page breaks.',
    narration:
      'It works on real pages. Letter, A4, legal, measured in millimetres, with absolute positions and real page breaks. Build the invoice once, print it forever.',
    gap: 1000,
    async run(h) {
      await h.click(h.page.locator('.ls-toolbar button[aria-label="Fit"]'))
      await h.moveTo(h.page.locator('.ls-block').nth(3), 0.5, 0.5, 30)
      await h.moveTo(h.page.locator('.ls-block').nth(5), 0.4, 0.6, 26)
    }
  },
  {
    id: 'data',
    kind: 'app',
    kicker: '02 · Your data',
    caption: '{{fields}} are filled from JSON. Edit a value, the page follows.',
    narration:
      'Fields come from your data. Change the client, change the total, and the page updates as you type. The same layout can render a thousand different invoices.',
    gap: 1000,
    async run(h) {
      const { page } = h
      await h.click(page.getByRole('button', { name: 'Data', exact: true }))
      await h.wait(500)
      const client = page.getByRole('textbox', { name: 'Client', exact: true })
      await h.click(client)
      await client.fill('')
      await h.type(client, 'Whitfield Loft Trust', 42)
      await h.wait(250)
      const total = page.getByRole('textbox', { name: 'Total', exact: true })
      await h.click(total)
      await total.fill('')
      await h.type(total, '$21,480.00', 55)
      await h.wait(300)
      await h.click(page.getByRole('button', { name: 'Close' }))
    }
  },
  {
    id: 'template',
    kind: 'app',
    kicker: '03 · Templates are JSON',
    caption: 'Every template is a plain document: pages, blocks, positions.',
    narration:
      'Every template is plain JSON, so a document is never trapped inside the editor.',
    gap: 900,
    async run(h) {
      const { page } = h
      const tab = page.locator('.demo-bar button', { hasText: 'Letterhead letter' })
      for (let attempt = 0; attempt < 3; attempt++) {
        await h.click(tab)
        await h.wait(450)
        if (((await tab.getAttribute('class')) ?? '').includes('is-active')) break
      }
      await h.wait(400)
      await h.click(page.locator('.ls-toolbar button[aria-label="Fit"]'))
      await h.moveTo(page.locator('.ls-page'), 0.5, 0.42, 30)
    }
  },
  {
    id: 'drag',
    kind: 'app',
    kicker: '04 · Blocks are HTML',
    caption: 'Drag from the palette. Snap, move, resize. It is just markup.',
    narration:
      'The palette holds ready-made blocks. Drag one onto the page, and it lands where you drop it. Blocks snap to the page and to each other.',
    gap: 1000,
    async run(h) {
      const { page } = h
      const item = page.locator('.ls-palette-body .ls-item').filter({ hasText: 'client-signature-name' }).first()
      await item.scrollIntoViewIfNeeded()
      await h.moveTo(item, 0.35, 0.5, 18)
      const before = await page.locator('.ls-block').count()
      await h.drag(item, { pageX: 0.62, pageY: 0.85 })
      await h.wait(300)
      if ((await page.locator('.ls-block').count()) === before) {
        await h.drag(item, { pageX: 0.62, pageY: 0.85 })
        await h.wait(300)
      }
      await h.drag(page.locator('.ls-block.is-selected'), { dx: -70, dy: -6 }, { fromCenter: true })
    }
  },
  {
    id: 'markup',
    kind: 'app',
    kicker: '05 · Write your own',
    caption: 'Edit the markup, name the block, save it to your library.',
    narration:
      'Blocks are HTML. Edit the markup in the inspector, name it, save it to the library, and it is waiting there next time.',
    gap: 1000,
    async run(h) {
      const { page } = h
      const name = page.getByRole('textbox', { name: 'Name' })
      await h.click(name)
      await name.fill('')
      await h.type(name, 'Countersignature', 55)
      const markup = page.getByRole('textbox', { name: 'Markup' })
      await h.click(markup)
      await markup.fill('')
      await h.type(
        markup,
        '<div style="font:italic 17px Georgia,serif;border-top:1px solid #cfc8bd;padding-top:10px">Avery Whitfield<br><span style="font:400 11px -apple-system,sans-serif;color:#7a736a">Signed for {{company-name}}</span></div>',
        4
      )
      await h.click(page.getByRole('button', { name: 'Apply' }))
      await h.wait(350)
      await h.click(page.locator('.ls-block-actions button[aria-label="Save to library"]'))
      await h.wait(500)
    }
  },
  {
    id: 'why',
    kind: 'app',
    kicker: '06 · Where it fits',
    caption: 'PDF libraries have no editor. Page builders have no paper.',
    narration:
      'Most options leave a gap. PDF libraries give you an API and no editor. Page builders are made for websites, where layout flows. Leafset is the page layer in between: arrange the page visually, and ship plain HTML.',
    gap: 1100,
    async run(h) {
      const { page } = h
      await h.moveTo(page.locator('.ls-page'), 0.3, 0.62, 40)
      await h.moveTo(page.locator('.ls-toolbar'), 0.5, 0.5, 30)
    }
  },
  {
    id: 'theme',
    kind: 'app',
    kicker: '07 · Theme is a prop',
    caption: 'Swap tokens for your brand, or bring your own CSS.',
    narration:
      'Everything is a prop, including the theme. Change a few tokens and the editor matches your product. The page keeps its own CSS.',
    gap: 900,
    async run(h) {
      const { page } = h
      await page.locator('select[aria-label="Theme"]').selectOption('slate')
      await h.wait(600)
      await h.moveTo(page.locator('.ls-canvas'), 0.6, 0.5, 26)
      await page.locator('select[aria-label="Theme"]').selectOption('terracotta')
      await h.wait(800)
    }
  },
  {
    id: 'saved',
    kind: 'app',
    kicker: '08 · Your backend',
    caption: 'Seven optional storage methods, one HTTP adapter, one example server.',
    narration:
      'Saving is an adapter. Seven optional methods, a bundled HTTP client and a working example server, so blocks, images and documents go wherever you point them.',
    gap: 900,
    async run(h) {
      const { page } = h
      await h.click(page.locator('.ls-tabs .ls-tab', { hasText: 'Saved' }))
      await h.wait(400)
      await h.moveTo(page.locator('.ls-palette-body .ls-item').first(), 0.4, 0.5, 24)
      await h.moveTo(page.locator('.ls-palette-foot'), 0.4, 0.5, 22)
    }
  },
  {
    id: 'export',
    kind: 'app',
    kicker: '09 · Clean export',
    caption: 'Print to PDF, or take one standalone HTML file with no editor chrome.',
    narration:
      'Print gives you the PDF. Export gives you a single standalone HTML file: no editor chrome, no scripts, just the page. Hand it to any HTML to PDF engine.',
    gap: 700,
    async run(h) {
      const { page } = h
      await h.click(page.locator('.ls-toolbar button', { hasText: 'Print' }))
      await h.wait(700)
      await h.click(page.locator('.ls-toolbar button[aria-label="HTML"]'))
      await h.exported()
      await h.wait(600)
    }
  },
  {
    id: 'preview',
    kind: 'export',
    kicker: '10 · What comes out',
    caption: 'Standalone HTML, real page size, ready for any renderer.',
    narration:
      'This is what comes out. Clean markup, real page sizes, ready to print or to send to a renderer.',
    gap: 1200,
    async run(h) {
      await h.showExport()
    }
  },
  { id: 'close', kind: 'card', card: 'end', gap: 0, narration: 'Leafset is MIT licensed. npm install leafset. The code and the docs are on GitHub.' }
]
