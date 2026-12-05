import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `npm run dev` serves the playground from index.html.
// `npm run build` builds the library into dist/.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es', 'cjs'],
      fileName: format => (format === 'es' ? 'leafset.js' : 'leafset.cjs'),
      cssFileName: 'leafset'
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'jsxRuntime'
        }
      }
    },
    sourcemap: true,
    target: 'es2020'
  }
})
