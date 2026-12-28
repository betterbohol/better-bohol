import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import ErrorPage from './components/ErrorPage.jsx'
import Layout from './components/Layout.jsx'
import Article from './pages/Article.jsx'
import Contact from './pages/Contact.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import News from './pages/News.jsx'
import Services from './pages/Services.jsx'

// The admin prototype has demo accounts only, so a production build leaves it out
// unless VITE_ADMIN_PROTOTYPE=true is set.
const AdminApp = import.meta.env.DEV || import.meta.env.VITE_ADMIN_PROTOTYPE === 'true'
  ? lazy(() => import('../admin/AdminApp.jsx'))
  : null

export default function App() {
  return (
    <Routes>
      {AdminApp && <Route path="admin/*" element={<Suspense fallback={<p role="status">Loading admin…</p>}><AdminApp /></Suspense>} />}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="news" element={<News />} />
        <Route path="news/:slug" element={<Article />} />
        <Route path="services" element={<Services />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<ErrorPage code={404} />} />
      </Route>
    </Routes>
  )
}
