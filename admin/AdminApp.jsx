// Every /admin address. Signed-out visitors are sent to /admin/login.
// First, so each screen's own styles can build on it.
import './admin.css'
import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { reload, runSchedules } from './core/db.js'
import { can } from './core/permissions.js'
import { TYPES } from './core/contentTypes.js'
import Account from './features/account/Account.jsx'
import Login from './features/auth/Login.jsx'
import ContentList from './features/content/ContentList.jsx'
import Editor from './features/content/Editor.jsx'
import History from './features/content/History.jsx'
import { AllContent, Archive, ReviewQueue } from './features/content/Queues.jsx'
import Review from './features/content/Review.jsx'
import SearchDetails from './features/content/SearchDetails.jsx'
import Dashboard from './features/dashboard/Dashboard.jsx'
import SearchResults from './features/dashboard/SearchResults.jsx'
import Connections from './features/data/Connections.jsx'
import Portals from './features/data/Portals.jsx'
import Activity from './features/manage/Activity.jsx'
import Analytics from './features/manage/Analytics.jsx'
import Settings from './features/manage/Settings.jsx'
import Users from './features/manage/Users.jsx'
import Media from './features/media/Media.jsx'
import SitePreview from './features/preview/SitePreview.jsx'
import Applications from './features/requests/Applications.jsx'
import Report from './features/requests/Report.jsx'
import Reports from './features/requests/Reports.jsx'
import Shell from './features/shell/Shell.jsx'
import FeedbackProvider from './shared/Feedback.jsx'
import { useSession } from './shared/hooks.js'
import { NoAccess, NotFound } from './shared/ui.jsx'

function SignedIn() {
  const user = useSession()
  const { pathname, search } = useLocation()
  return user ? <Shell /> : <Navigate to="/admin/login" replace state={{ from: pathname + search }} />
}

function SignedOut() {
  const user = useSession()
  const { state } = useLocation()
  return user ? <Navigate to={state?.from || '/admin'} replace /> : <Login />
}

function Needs({ ability }) {
  const user = useSession()
  if (!user) return null
  return can(user, ability) ? <Outlet /> : <NoAccess user={user} ability={ability} />
}

// Only known content types have a list and an editor.
function KnownType() {
  const { type } = useParams()
  return Object.hasOwn(TYPES, type) ? <Outlet /> : <NotFound />
}

const guard = (ability, routes) => <Route element={<Needs ability={ability} />}>{routes}</Route>

export default function AdminApp() {
  useEffect(() => {
    runSchedules()
    const timer = setInterval(runSchedules, 15000)
    // Another tab changed the data.
    const changed = event => event.key?.startsWith('bb-admin-db') && reload()
    window.addEventListener('storage', changed)
    return () => {
      clearInterval(timer)
      window.removeEventListener('storage', changed)
    }
  }, [])

  return (
    <FeedbackProvider>
      <div className="adm">
        <meta name="robots" content="noindex" />
        <Routes>
          <Route path="login" element={<SignedOut />} />
          <Route element={<SignedIn />}>
            <Route index element={<Dashboard />} />
            <Route path="search" element={<SearchResults />} />
            <Route path="site" element={<SitePreview />} />
            <Route path="account" element={<Account />} />
            {guard('content.view', <>
              <Route path="content" element={<AllContent />} />
              <Route path="review" element={<ReviewQueue />} />
              <Route path="archive" element={<Archive />} />
              <Route path="media" element={<Media />} />
              <Route path=":type" element={<KnownType />}>
                <Route index element={<ContentList />} />
                <Route path="new" element={<Editor />} />
                <Route path=":id" element={<Editor />} />
                <Route path=":id/review" element={<Review />} />
                <Route path=":id/history" element={<History />} />
                <Route path=":id/search" element={<SearchDetails />} />
              </Route>
            </>)}
            {guard('reports', <>
              <Route path="reports" element={<Reports />} />
              <Route path="reports/:id" element={<Report />} />
            </>)}
            {guard('applications', <>
              <Route path="applications" element={<Applications />} />
              <Route path="applications/:id" element={<Applications />} />
            </>)}
            {guard('connections', <Route path="connections" element={<Connections />} />)}
            {guard('portals', <Route path="portals" element={<Portals />} />)}
            {guard('analytics', <Route path="analytics" element={<Analytics />} />)}
            {guard('users', <Route path="users" element={<Users />} />)}
            {guard('activity', <Route path="activity" element={<Activity />} />)}
            {guard('settings', <Route path="settings" element={<Settings />} />)}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </div>
    </FeedbackProvider>
  )
}
