import { ClerkFailed, ClerkLoading, UserButton } from '@clerk/react'
import { useState } from 'react'
// "Bohol's Chocolate Hills" by Rogel Tura, CC0, from Wikimedia Commons.
import photo from '../assets/chocolate-hills-1920.webp'
import PageTitle from '../components/PageTitle.jsx'
import SignInForm from '../components/SignInForm.jsx'
import SignUpForm from '../components/SignUpForm.jsx'
import { signInAvailable, useSession } from '../session.jsx'
import { site } from '../site.js'

export default function Login() {
  // Clerk loads in its own time; every state below gets an answer.
  const { isLoaded, isSignedIn } = useSession()
  const [mode, setMode] = useState('sign-in')
  return (
    <>
      <meta name="robots" content="noindex" />
      <div className="login-page">
        {/* Purely visual; the forms beside it carry the meaning. */}
        <div className="login-panel" aria-hidden="true">
          <img src={photo} alt="" width="1920" height="1279" />
          <p className="login-panel-statement">{site.tagline}</p>
          <p className="login-panel-caption">{site.place}</p>
        </div>
        <div className="login-main">
          <PageTitle intro="Sign in or create a free account with just your email. No password — we send a code instead.">Login</PageTitle>
          {!signInAvailable && <p className="notice" role="status">Sign-in is not available right now. You can use the rest of the site without an account.</p>}
          {signInAvailable && (
            <>
              <ClerkLoading><p className="notice" role="status">Checking your account…</p></ClerkLoading>
              <ClerkFailed>
                <div className="notice" role="alert">
                  <p>We could not connect to the sign-in service. Please try again in a few minutes. You can use the rest of the site without an account.</p>
                  <button type="button" className="button" onClick={() => window.location.reload()}>Try again</button>
                </div>
              </ClerkFailed>
            </>
          )}
          {isLoaded && !isSignedIn && (
            <>
              <div className="auth-switch" role="group" aria-label="Sign in or sign up">
                <button type="button" aria-pressed={mode === 'sign-in'} onClick={() => setMode('sign-in')}>Sign in</button>
                <button type="button" aria-pressed={mode === 'sign-up'} onClick={() => setMode('sign-up')}>Sign up</button>
              </div>
              {/* Both forms stay mounted, so switching tabs keeps the step you
                  were on, what you typed, and the resend timer running. */}
              <div className="auth-forms">
                <div hidden={mode !== 'sign-in'}><SignInForm /></div>
                <div hidden={mode !== 'sign-up'}><SignUpForm /></div>
              </div>
            </>
          )}
          {isLoaded && isSignedIn && (
            <>
              <p className="notice">You are signed in.</p>
              <span className="login-account"><UserButton /></span>
            </>
          )}
        </div>
      </div>
    </>
  )
}
