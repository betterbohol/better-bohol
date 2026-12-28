import { useSignUp } from '@clerk/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

// Our own sign-up form: the address first, then the code that turns it into an
// account. No password is asked for; the email code is the whole identity.
const PROTECT = 'Clerk could not verify this device automatically. Please try again in a moment.'

export default function SignUpForm() {
  const { signUp } = useSignUp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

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
    setStep('code')
  }

  async function verify(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const verified = await signUp.verifications.verifyEmailCode({ code })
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
    if (sent.error) report(sent)
  }

  function changeEmail() {
    setStep('email')
    setCode('')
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
      <label htmlFor="signup-code">Code</label>
      <input id="signup-code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={event => setCode(event.target.value)} disabled={busy} />
      <button className="button" type="submit" disabled={busy}>Verify</button>
      <div className="auth-quiet">
        <button type="button" onClick={resend} disabled={busy}>Resend code</button>
        <button type="button" onClick={changeEmail} disabled={busy}>Change email</button>
      </div>
    </form>
  )
}