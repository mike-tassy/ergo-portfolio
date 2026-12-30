import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { MotionConfig } from 'motion/react'
import App from './App.jsx'
import { SettingsProvider } from './context/SettingsContext.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* reducedMotion="user" turns off movement for people who ask their device for less. */}
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <SettingsProvider>
          <App />
        </SettingsProvider>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
