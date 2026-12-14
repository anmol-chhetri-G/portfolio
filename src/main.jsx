import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './styles/global.css'
import { resolveInitialTheme } from './utils/theme'

// Match saved preference or user OS color scheme before first React mount to avoid flash.
document.documentElement.setAttribute('data-theme', resolveInitialTheme())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
