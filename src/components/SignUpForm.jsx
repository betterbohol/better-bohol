import { useSignUp } from '@clerk/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OtpInput from './OtpInput.jsx'
import { formatClock, useCountdown } from '../useCountdown.js'

// Our own sign-up form: the address first, then the code that turns it into an
// account. No password is asked for; the email code is the whole identity.
const PROTECT = 'Clerk could not verify this device automatically. Please try again in a moment.'
const RESEND_SECONDS = 30 // Clerk rate-limits codes server-side; this is politeness on top.
const CODE_EXPIRY_SECONDS = 600 // Clerk email codes stop working after ten minutes.
const CODE_LENGTH = 6 // Clerk's email codes are six digits.

export default function SignUpForm() {
  const { signUp } = useSignUp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState([])
  const [step, setStep] = useState('email')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [cooldown, startCooldown] = useCountdown(RESEND_SECONDS)
  const [expires, startExpiry] = useCountdown(CODE_EXPIRY_SECONDS)

  // Clerk answers with an error object instead of throwing; longMessage is the
  // human one. A generic line covers anything unreadable.
  const report = result => setError(result.error?.longMessage || result.error?.message || 'Something went wrong. Try again.')

  async function createAccount(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const created = await signUp.create({ emailAddress: email })
    const sent = created.error ? created : await signUp.verifications.sendEmailCode()
    setBusy(false)
    if (sent.error) return report(sent)
    if (signUp.status === 'needs_protect_check') return setError(PROTECT)
    startCooldown()
    startExpiry()
    setStep('code')
  }

  async function verify(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const verified = await signUp.verifications.verifyEmailCode({ code: code.join('') })
    const done = verified.error ? verified : await signUp.finalize()
    setBusy(false)
    if (done.error) return report(done)
    if (signUp.status === 'needs_protect_check') return setError(PROTECT)
    navigate('/', { replace: true })
  }

  async function resend() {
    setError('')
    setBusy(true)
    const sent = await signUp.verifications.sendEmailCode()
    setBusy(false)
    if (sent.error) return report(sent)
    startCooldown()
    startExpiry()
  }

  function changeEmail() {
    setStep('email')
    setCode([])
    setError('')
  }

  if (step === 'email') {
    return (
      <form className="auth-form" onSubmit={createAccount}>
        {error && <p className="notice" role="alert">{error}</p>}
        <label htmlFor="signup-email">Email address</label>
        <input id="signup-email" type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={event => setEmail(event.target.value)} disabled={busy} />
        <button className="button" type="submit" disabled={busy}>Create account</button>
      </form>
    )
  }

  return (
    <form className="auth-form" onSubmit={verify}>
      {error && <p className="notice" role="alert">{error}</p>}
      <p className="auth-sent">We sent a code to <strong>{email}</strong>. Enter it below to finish creating your account.</p>
      <span className="auth-label">Code</span>
      <OtpInput value={code} onChange={setCode} disabled={busy} />
      <p className="auth-expiry">{expires > 0 ? <>Code expires in <strong>{formatClock(expires)}</strong></> : 'This code has expired. Send a new one.'}</p>
      <button className="button" type="submit" disabled={busy || code.join('').length < CODE_LENGTH}>Verify</button>
      <div className="auth-quiet">
        <button type="button" onClick={resend} disabled={busy || cooldown > 0}>{cooldown > 0 ? `Resend code in ${formatClock(cooldown)}` : 'Resend code'}</button>
        <button type="button" onClick={changeEmail} disabled={busy}>Change email</button>
      </div>
    </form>
  )
}
