// The admin opens only for people signed in with Clerk. This does not protect real data: the
// backend must check each request.
import { ClerkFailed } from '@clerk/react'
import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { loginUrl } from '../src/returnTo.js'
import { useProfile, useSession as useClerkSession } from '../src/session.jsx'
import * as auth from './core/services/authService.js'
import { useSession } from './shared/hooks.js'

export default function ClerkGate({ children }) {
  const { isLoaded, isSignedIn } = useClerkSession()
  const { user: account } = useProfile()
  const user = useSession()
  const { pathname, search } = useLocation()
  const login = <Navigate to={loginUrl(pathname + search)} replace />

  // Runs again when people change their details in Clerk.
  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn) return auth.endSession()
    if (!account) return
    const email = account.primaryEmailAddress?.emailAddress ?? ''
    auth.startSession({ id: account.id, name: account.fullName || account.username || email || 'No name', email, twoStep: Boolean(account.twoFactorEnabled) })
  }, [isLoaded, isSignedIn, account])

  // The login page explains when Clerk cannot be reached.
  if (!isLoaded) return <><p role="status">Loading admin…</p><ClerkFailed>{login}</ClerkFailed></>
  if (!isSignedIn) return login
  return user && children
}
