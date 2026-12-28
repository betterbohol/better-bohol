import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, createBrowserRouter, RouterProvider } from 'react-router-dom'
import { applySettings, savedSettings } from './accessibility.js'
import App from './App.jsx'
import '@fontsource-variable/inter'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'

// The admin editor needs a data router to warn before unsaved work is left behind.
// Visitors get the smaller one: a normal build drops the other from the script.
const router = import.meta.env.DEV || import.meta.env.VITE_ADMIN_PROTOTYPE === 'true'
  ? <RouterProvider router={createBrowserRouter([{ path: '*', element: <App /> }])} />
  : <BrowserRouter><App /></BrowserRouter>

applySettings(savedSettings())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {router}
  </StrictMode>,
)
