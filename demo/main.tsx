import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
// Same import a consumer writes. The package marks JS as side-effect free, so the
// stylesheet has to be pulled in on purpose.
import '../src/styles/leafset.css'
import './demo.css'
import './tiptap.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
)
