import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/unbounded'
import '@fontsource-variable/hanken-grotesk'
// Concept-site faces (only downloaded when a concept preview uses them)
import '@fontsource-variable/oswald'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/archivo/wdth.css'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
