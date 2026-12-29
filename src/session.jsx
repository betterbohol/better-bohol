import { ClerkProvider, Show, useAuth } from '@clerk/react'

// Set when the site is built. Without it the public site still works, but nobody can sign in.
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
export const signInAvailable = Boolean(publishableKey)
if (!signInAvailable) console.warn('Sign-in is off: VITE_CLERK_PUBLISHABLE_KEY was not set when this site was built. See .env.example.')

const nobody = {}

// Clerk's hooks and components fail outside its provider, so use these instead of Clerk's own.
export const useSession = signInAvailable ? useAuth : () => nobody
export const SignedIn = ({ children }) => signInAvailable && <Show when="signed-in">{children}</Show>
// Also shown while Clerk is loading or cannot be reached, so the Login button never goes missing.
export const SignedOut = ({ children }) => {
  const { isSignedIn } = useSession()
  return signInAvailable && !isSignedIn && children
}

export function SessionProvider({ children }) {
  if (!signInAvailable) return children
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      // Brand blue and the site's font replace Clerk's defaults on every component.
      appearance={{ variables: { colorPrimary: '#003399', fontFamily: "'Inter Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" } }}
    >
      {children}
    </ClerkProvider>
  )
}
