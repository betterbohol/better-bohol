import { ClerkProvider, useAuth, useClerk, useUser } from '@clerk/react'
import { useEffect } from 'react'
import { useAccount } from './account.js'

// Set when the site is built. Without it the public site still works, but nobody can sign in.
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
export const signInAvailable = Boolean(publishableKey)
if (!signInAvailable) console.warn('Sign-in is off: VITE_CLERK_PUBLISHABLE_KEY was not set when this site was built. See .env.example.')

const nobody = {}

// Clerk's hooks and components fail outside its provider, so use these instead of Clerk's own.
export const useSession = signInAvailable ? useAuth : () => nobody
export const useProfile = signInAvailable ? useUser : () => nobody
export const useAccountActions = signInAvailable ? useClerk : () => nobody

// The headings above Clerk's forms on the login page. Clerk's own words are used for the rest.
const localization = {
  signIn: { start: { titleCombined: 'Welcome back!', subtitleCombined: 'Enter your email and we will send you a code.' } },
  signUp: { start: { title: 'Create your account', subtitle: 'Enter your email and we will send you a code.' } },
}

// Tells the backend who signed in or registered, on whichever page that happens.
function SaveAccount() {
  const { isLoaded, userId, getToken } = useAuth()
  useEffect(() => {
    if (!isLoaded) return
    const { save, clear } = useAccount.getState()
    if (userId) save(userId, getToken)
    else clear()
    // getToken may be a new function on every render. Only a different person matters.
  }, [isLoaded, userId])
  return null
}

export function SessionProvider({ children }) {
  if (!signInAvailable) return children
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      afterSignOutUrl="/"
      localization={localization}
      // Brand blue and the site's font replace Clerk's defaults on every component.
      appearance={{ variables: { colorPrimary: '#003399', fontFamily: "'Inter Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" } }}
    >
      <SaveAccount />
      {children}
    </ClerkProvider>
  )
}
