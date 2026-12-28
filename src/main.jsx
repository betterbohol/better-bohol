import { ClerkProvider } from '@clerk/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import '@fontsource-variable/inter'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'

// Sign-in will not work without the Clerk publishable key.
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
if (!publishableKey) throw new Error('Add VITE_CLERK_PUBLISHABLE_KEY to frontend/.env — see .env.example.')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={publishableKey}
      // Brand blue and the site's font replace Clerk's defaults on every component.
      appearance={{ variables: { colorPrimary: '#003399', fontFamily: "'Inter Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" } }}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ClerkProvider>
  </StrictMode>,
)