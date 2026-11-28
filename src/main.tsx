// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts'
import './styles/global.css'
import { App } from './app/App'
import { ensureSeedMedia } from './store/seed/media'

const root = document.getElementById('root')
if (!root) throw new Error('Root element missing')

void ensureSeedMedia()

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
