import { ClerkProvider } from '@clerk/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { applySettings, savedSettings } from './accessibility.js'
import App from './App.jsx'
import '@fontsource-variable/inter'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'

// Sign-in will not work without the Clerk publishable key.
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
if (!publishableKey) throw new Error('Add VITE_CLERK_PUBLISHABLE_KEY to frontend/.env — see .env.example.')

// The admin editor needs a data router to warn before unsaved work is left behind.
const router = createBrowserRouter([{ path: '*', element: <App /> }])

applySettings(savedSettings())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={publishableKey}
      // Brand blue and the site's font replace Clerk's defaults on every component.
      appearance={{ variables: { colorPrimary: '#003399', fontFamily: "'Inter Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" } }}
    >
      <RouterProvider router={router} />
    </ClerkProvider>
  </StrictMode>,
)
