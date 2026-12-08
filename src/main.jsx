import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './agency.css'
import AgencyApp from './AgencyApp.jsx'
import { LanguageProvider } from './context/LanguageContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <AgencyApp />
    </LanguageProvider>
  </StrictMode>,
)
