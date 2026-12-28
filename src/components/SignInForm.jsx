import { useSignIn } from '@clerk/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

// Our own sign-in form for the email-code strategy: the address first, then
// the code from the email. Every step answers with an error or a next step.
const PROTECT = 'Clerk could not verify this device automatically. Please try again in a moment.'

export default function SignInForm() {
  const { signIn } = useSignIn()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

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
    setStep('code')
  }

  async function verify(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const verified = await signIn.emailCode.verifyCode({ code })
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
    if (sent.error) report(sent)
  }

  function changeEmail() {
    setStep('email')
    setCode('')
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
      <label htmlFor="signin-code">Code</label>
      <input id="signin-code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={event => setCode(event.target.value)} disabled={busy} />
      <button className="button" type="submit" disabled={busy}>Sign in</button>
      <div className="auth-quiet">
        <button type="button" onClick={resend} disabled={busy}>Resend code</button>
        <button type="button" onClick={changeEmail} disabled={busy}>Change email</button>
      </div>
    </form>
  )
}