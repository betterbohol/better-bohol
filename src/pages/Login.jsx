import { useAuth, UserButton } from '@clerk/react'
import { useState } from 'react'
// "Bohol's Chocolate Hills" by Rogel Tura, CC0, from Wikimedia Commons.
import photo from '../assets/chocolate-hills-1920.webp'
import PageTitle from '../components/PageTitle.jsx'
import SignInForm from '../components/SignInForm.jsx'
import SignUpForm from '../components/SignUpForm.jsx'
import { site } from '../site.js'

export default function Login() {
  // Clerk's Show renders nothing until Clerk loads, which leaves the page blank
  // when the session is slow or the widgets fail. Every state gets an answer.
  const { isLoaded, isSignedIn } = useAuth()
  const [mode, setMode] = useState('sign-in')
  return (
    <>
      <meta name="robots" content="noindex" />
      <div className="login-page">
        {/* Purely visual; the forms beside it carry the meaning. */}
        <div className="login-panel" aria-hidden="true">
          <img src={photo} alt="" width="1920" height="1279" />
          <p className="login-panel-caption">{site.place}</p>
        </div>
        <div className="login-main">
          <PageTitle>Login</PageTitle>
          {!isLoaded && <p className="notice" role="status">Checking your account…</p>}
          {isLoaded && !isSignedIn && (
            <>
              <p className="notice">You are not signed in yet. Sign in or create a free account to connect to Better Bohol.</p>
              <div className="auth-switch" role="group" aria-label="Sign in or sign up">
                <button type="button" aria-pressed={mode === 'sign-in'} onClick={() => setMode('sign-in')}>Sign in</button>
                <button type="button" aria-pressed={mode === 'sign-up'} onClick={() => setMode('sign-up')}>Sign up</button>
              </div>
              {mode === 'sign-in' ? <SignInForm /> : <SignUpForm />}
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