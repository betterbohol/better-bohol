import { useSignIn } from '@clerk/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OtpInput from './OtpInput.jsx'
import { formatClock, useCountdown } from '../useCountdown.js'

// Our own sign-in form for the email-code strategy: the address first, then
// the code from the email. Every step answers with an error or a next step.
const PROTECT = 'Clerk could not verify this device automatically. Please try again in a moment.'
const RESEND_SECONDS = 30 // Clerk rate-limits codes server-side; this is politeness on top.
const CODE_EXPIRY_SECONDS = 600 // Clerk email codes stop working after ten minutes.
const CODE_LENGTH = 6 // Clerk's email codes are six digits.

export default function SignInForm() {
  const { signIn } = useSignIn()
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

  async function sendCode(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const created = await signIn.create({ identifier: email })
    const sent = created.error ? created : await signIn.emailCode.sendCode()
    setBusy(false)
    if (sent.error) return report(sent)
    if (signIn.status === 'needs_protect_check') return setError(PROTECT)
    startCooldown()
    startExpiry()
    setStep('code')
  }

  async function verify(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const verified = await signIn.emailCode.verifyCode({ code: code.join('') })
    const done = verified.error ? verified : await signIn.finalize()
    setBusy(false)
    if (done.error) return report(done)
    if (signIn.status === 'needs_protect_check') return setError(PROTECT)
    navigate('/', { replace: true })
  }

  async function resend() {
    setError('')
    setBusy(true)
    const sent = await signIn.emailCode.sendCode()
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
      <form className="auth-form" onSubmit={sendCode}>
        {error && <p className="notice" role="alert">{error}</p>}
        <label htmlFor="signin-email">Email address</label>
        <input id="signin-email" type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={event => setEmail(event.target.value)} disabled={busy} />
        <button className="button" type="submit" disabled={busy}>Send code</button>
      </form>
    )
  }

  return (
    <form className="auth-form" onSubmit={verify}>
      {error && <p className="notice" role="alert">{error}</p>}
      <p className="auth-sent">We sent a code to <strong>{email}</strong>. Enter it below.</p>
      <span className="auth-label">Code</span>
      <OtpInput value={code} onChange={setCode} disabled={busy} />
      <p className="auth-expiry">{expires > 0 ? <>Code expires in <strong>{formatClock(expires)}</strong></> : 'This code has expired. Send a new one.'}</p>
      <button className="button" type="submit" disabled={busy || code.join('').length < CODE_LENGTH}>Sign in</button>
      <div className="auth-quiet">
        <button type="button" onClick={resend} disabled={busy || cooldown > 0}>{cooldown > 0 ? `Resend code in ${formatClock(cooldown)}` : 'Resend code'}</button>
        <button type="button" onClick={changeEmail} disabled={busy}>Change email</button>
      </div>
    </form>
  )
}
