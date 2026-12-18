import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { PosProvider } from './state/store'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PosProvider>
      <App />
    </PosProvider>
  </StrictMode>,
)
