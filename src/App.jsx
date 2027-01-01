import { Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import ErrorPage from './components/ErrorPage.jsx'
import Layout from './components/Layout.jsx'
import { lazyFile } from './newRelease.js'
import About from './pages/About.jsx'
import Article from './pages/Article.jsx'
import BoholMap from './pages/bohol/BoholMap.jsx'
import Culture from './pages/bohol/Culture.jsx'
import Forex from './pages/bohol/Forex.jsx'
import History from './pages/bohol/History.jsx'
import Holidays from './pages/bohol/Holidays.jsx'
import Hotlines from './pages/bohol/Hotlines.jsx'
import Municipalities from './pages/bohol/Municipalities.jsx'
import WeatherPage from './pages/bohol/WeatherPage.jsx'
import Contact from './pages/Contact.jsx'
import Cookies from './pages/Cookies.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import News from './pages/News.jsx'
import Privacy from './pages/Privacy.jsx'
import SearchResults from './pages/SearchResults.jsx'
import Services from './pages/Services.jsx'
import Sitemap from './pages/Sitemap.jsx'
import Terms from './pages/Terms.jsx'
import Transparency from './pages/Transparency.jsx'
import Travel from './pages/Travel.jsx'
import { loginPath } from './site.js'

// The admin opens for anyone who signs in. What they write stays in their own browser until the API can save it.
const AdminApp = lazyFile(() => import('../admin/AdminApp.jsx'))

// Loaded only when opened, because it brings the figures of every barangay.
const Town = lazyFile(() => import('./pages/bohol/Town.jsx'))

function LoginRedirect() { const { search } = useLocation(); return <Navigate to={{ pathname: loginPath, search }} replace /> } export default function App() {
  return (
    <Routes>
      <Route path="admin/*" element={<Suspense fallback={<p role="status">Loading admin…</p>}><AdminApp /></Suspense>} />
      <Route path={loginPath} element={<Login />} />
      {/* The old address, for bookmarks and links. */}
      <Route path="login" element={<LoginRedirect />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="bohol" element={<Navigate to="/about" replace />} />
        <Route path="bohol/history" element={<History />} />
        <Route path="bohol/culture" element={<Culture />} />
        <Route path="bohol/municipalities" element={<Municipalities />} />
        <Route path="bohol/municipalities/:slug" element={<Suspense fallback={<p role="status">Loading…</p>}><Town /></Suspense>} />
        <Route path="bohol/map" element={<BoholMap />} />
        <Route path="bohol/hotlines" element={<Hotlines />} />
        <Route path="bohol/holidays" element={<Holidays />} />
        <Route path="bohol/forex" element={<Forex />} />
        <Route path="bohol/weather" element={<WeatherPage />} />
        <Route path="news" element={<News />} />
        <Route path="news/:slug" element={<Article />} />
        <Route path="services" element={<Services />} />
        <Route path="travel" element={<Travel />} />
        <Route path="transparency" element={<Transparency />} />
        <Route path="contact" element={<Contact />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="sitemap" element={<Sitemap />} />
        <Route path="legal/terms" element={<Terms />} />
        <Route path="legal/privacy" element={<Privacy />} />
        <Route path="legal/cookies" element={<Cookies />} />
        <Route path="*" element={<ErrorPage code={404} />} />
      </Route>
    </Routes>
  )
}
