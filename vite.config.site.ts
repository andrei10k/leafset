import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Builds the public playground (index.html + demo/) into site/ for GitHub Pages.
//
//   npm run build:site
//   npm run preview:site
//
// A project page is served from /leafset/, a custom domain or <user>.github.io
// from /, so the base is a variable rather than a constant.
const base = process.env.SITE_BASE ?? '/leafset/'

export default defineConfig({
  base,
  plugins: [react()],
  publicDir: 'demo/public',
  build: {
    outDir: 'site',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2020'
  }
})
