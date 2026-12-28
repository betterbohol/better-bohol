import { SignIn, UserButton, useAuth } from '@clerk/react'
import PageTitle from '../components/PageTitle.jsx'

export default function Login() {
  // Clerk's Show renders nothing until Clerk loads, which leaves the page blank
  // when the session is slow or the widgets fail. Every state gets an answer.
  const { isLoaded, isSignedIn } = useAuth()
  return (
    <>
      <meta name="robots" content="noindex" />
      <div className="login-page">
        <PageTitle>Login</PageTitle>
        {!isLoaded && <p className="notice" role="status">Checking your account…</p>}
        {isLoaded && !isSignedIn && (
          <>
            <p className="notice">You are not signed in yet. Sign in or create a free account to connect to Better Bohol.</p>
            <div className="login-form"><SignIn fallbackRedirectUrl="/" /></div>
          </>
        )}
        {isLoaded && isSignedIn && (
          <>
            <p className="notice">You are signed in.</p>
            <span className="login-account"><UserButton /></span>
          </>
        )}
      </div>
    </>
  )
}