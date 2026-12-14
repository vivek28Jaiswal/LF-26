import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Apply saved theme and manual scroll restoration synchronously before first paint
if (typeof window !== 'undefined') {
  const savedTheme = window.localStorage.getItem('lf-theme')
  document.documentElement.dataset.theme =
    savedTheme === 'dark' ? 'dark' : 'light'

  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual'
  }
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
