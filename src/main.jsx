import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { removeOldDrafts } from '../admin/core/drafts.js'
import { applySettings, useAccessibility } from './accessibility.js'
import App from './App.jsx'
import { SessionProvider } from './session.jsx'
import '@fontsource-variable/inter'
import './index.css'

// The admin editor needs a data router to warn before unsaved work is left behind.
const router = createBrowserRouter([{ path: '*', element: <App /> }])

applySettings(useAccessibility.getState().settings)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  </StrictMode>,
)

// Here and not in the admin, so that it also happens when no staff member comes back to this computer.
removeOldDrafts()
