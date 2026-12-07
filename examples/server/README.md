# Example server

A reference backend for leafset. It implements the contract `createHttpStorage()` speaks, so
you can save blocks, upload images, store documents and render PDFs without writing a server
from scratch. SQLite, Postgres or S3 are left as an exercise; the shapes are the same.

## Run it

```bash
git clone https://github.com/andrei10k/leafset.git
cd leafset/examples/server
npm install
npm start          # http://localhost:8787
```

Optional, for `POST /pdf`:

```bash
npx playwright install chromium
```

## Point the editor at it

```tsx
import { Leafset, blocks, createHttpStorage } from '@andrei10k/leafset'

const storage = createHttpStorage({ baseUrl: 'http://localhost:8787' })

export function Editor() {
  return <Leafset blocks={blocks} storage={storage} />
}
```

## Endpoints

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| `GET` | `/blocks` | – | `BlockDefinition[]` |
| `POST` | `/blocks` | `BlockDefinition` | `BlockDefinition` |
| `DELETE` | `/blocks/:id` | – | `204` |
| `POST` | `/uploads` | raw file bytes, `content-type` = mime | `{ url, size }` |
| `GET` | `/documents` | – | `SavedDocument[]` |
| `POST` | `/documents` | `{ id?, name, document }` | `SavedDocument` |
| `DELETE` | `/documents/:id` | – | `204` |
| `POST` | `/pdf` | `{ html, title? }` | `application/pdf` |

The page builder never calls `/pdf` itself. `serializeDocument()` produces the HTML, then you
send it:

```ts
const html = serializeDocument(document, { merge })
const pdf = await fetch('http://localhost:8787/pdf', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ html, title: 'Invoice 14' })
}).then(response => response.blob())
```

## Notes

- Everything is stored in `data/` (one JSON file plus uploaded images). No database.
- Uploads are written with a random name; the response URL is absolute, so exported documents
  stay valid.
- `access-control-allow-origin` echoes the request origin to keep local development simple.
  Tighten it before deploying.
- There is no authentication. Add your own token check before using this in production.
