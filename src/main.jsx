import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { applySettings, useAccessibility } from './accessibility.js'
import App from './App.jsx'
import { reloadForNewRelease } from './newRelease.js'
import { SessionProvider } from './session.jsx'
import '@fontsource-variable/inter'
import './index.css'

// The admin editor needs a data router to warn before unsaved work is left behind.
const router = createBrowserRouter([{ path: '*', element: <App /> }])

// The build gives this file a new name in every release.
reloadForNewRelease(import.meta.url)

applySettings(useAccessibility.getState().settings)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  </StrictMode>,
)
