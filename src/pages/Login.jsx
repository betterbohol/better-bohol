import { ClerkFailed, ClerkLoaded, ClerkLoading, SignIn, SignUp } from '@clerk/react'
import { ArrowLeft } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
// "Bohol's Chocolate Hills" by Rogel Tura, CC0, from Wikimedia Commons.
import photo from '../assets/chocolate-hills-1920.webp'
import smallPhoto from '../assets/chocolate-hills-960.webp'
import logo from '../assets/logo.webp'
import { returnTo } from '../returnTo.js'
import { signInAvailable, useSession } from '../session.jsx'
import { site } from '../site.js'

// Shown in place of Clerk's form when there is no form to show.
function Message({ children, ...props }) {
  return (
    <div className="login-message" {...props}>{children}</div>
  )
}

// Clerk's form fills the space under the page's own logo.
const appearance = {
  options: { logoPlacement: 'none' },
  elements: {
    rootBox: 'login-form',
    cardBox: { width: '100%', maxWidth: '100%', border: 0, borderRadius: 0, boxShadow: 'none' },
    card: { padding: '1.75rem .25rem', border: 0, borderRadius: 0, boxShadow: 'none' },
    headerTitle: { fontFamily: 'var(--heading-font)', fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-.015em', lineHeight: 1.333 },
    headerSubtitle: { fontSize: '.8125rem', lineHeight: 1.5 },
    formFieldInput: { minHeight: '2.75rem', borderRadius: '.5rem', fontSize: '.9375rem' },
    formButtonPrimary: { minHeight: '2.75rem', borderRadius: '.5rem', fontSize: '.875rem', fontWeight: 600 },
    footer: { background: 'none' },
    // Clerk's own links between the two forms. The line under the form does this.
    footerAction: { display: 'none' },
  },
}

// A page of its own, without the site's header and footer. The form is Clerk's, and so are
// its choices: turn on passwords, Google and so on in the Clerk dashboard.
export default function Login() {
  const { isSignedIn } = useSession()
  const { pathname, search } = useLocation()
  const next = returnTo(search, window.location.origin)
  if (isSignedIn) return <Navigate to={next} replace />

  // ?tab=register opens the sign-up form. Both addresses keep the page to open afterwards.
  const registering = new URLSearchParams(search).get('tab') === 'register'
  const loginParams = new URLSearchParams(search)
  loginParams.delete('tab')
  const registerParams = new URLSearchParams(loginParams)
  registerParams.set('tab', 'register')
  const loginAddress = `${pathname}${loginParams.size ? `?${loginParams}` : ''}`
  const registerAddress = `${pathname}?${registerParams}`
  const title = registering ? 'Register' : 'Login'
  return (
    <main className="login-page">
      <title>{`${title} | ${site.name}`}</title>
      <meta name="robots" content="noindex" />
      <div className="login-side">
        <Link className="login-back" to="/"><ArrowLeft size="1rem" aria-hidden="true" />Back to {site.name}</Link>
        <div className="login-content">
          <img className="login-logo" src={logo} alt={site.name} width="1200" height="199" />
          {!signInAvailable && <Message role="status"><p>Sign-in is not available right now. You can use the rest of the site without an account.</p></Message>}
          {signInAvailable && (
            <>
              <ClerkLoading><Message role="status"><p>Loading…</p></Message></ClerkLoading>
              <ClerkFailed>
                <Message role="alert">
                  <p>We could not connect to the sign-in service. Please try again in a few minutes. You can use the rest of the site without an account.</p>
                  <button type="button" className="button" onClick={() => window.location.reload()}>Try again</button>
                </Message>
              </ClerkFailed>
              <ClerkLoaded>
                {/* Without these addresses Clerk sends people to the one in its dashboard. */}
                {registering
                  ? <SignUp routing="hash" signInUrl={loginAddress} forceRedirectUrl={next} signInForceRedirectUrl={next} appearance={appearance} />
                  // Also signs people up, if their email address has no account yet.
                  : <SignIn routing="hash" withSignUp forceRedirectUrl={next} signUpForceRedirectUrl={next} appearance={appearance} />}
                <p className="login-switch">
                  {registering
                    ? <>Already have an account? <Link to={loginAddress} replace>Log in</Link></>
                    : <>Don’t have an account yet? <Link to={registerAddress} replace>Register</Link></>}
                </p>
              </ClerkLoaded>
            </>
          )}
        </div>
        <p className="login-legal">By continuing, you agree to our <Link to="/legal/terms">Terms of Use</Link> and acknowledge our <Link to="/legal/privacy">Privacy Policy</Link>.</p>
      </div>
      <figure className="login-photo">
        <img src={photo} srcSet={`${smallPhoto} 960w, ${photo} 1920w`} sizes="(max-width: 56rem) 1px, 80vw" alt="" />
        <figcaption>
          <strong>Discover Bohol</strong>
          Home of the Chocolate Hills, more than 1,200 grass-covered hills, on the country’s first UNESCO Global Geopark.
        </figcaption>
      </figure>
    </main>
  )
}
