// Demo sign-in. It protects nothing: the backend will replace it.
import { Eye, EyeOff } from 'lucide-react'
import logo from '../../../src/assets/logo.webp'
import { describeUser } from '../../core/permissions.js'
import { Field } from '../../shared/Field.jsx'
import { useLogin } from './useLogin.js'
import './Login.css'

export default function Login() {
  const login = useLogin()
  const { values, errors, challenge } = login

  return (
    <main className="login">
      <title>Sign in | Better Bohol admin</title>
      <section className="card">
        <img src={logo} alt="Better Bohol" width="220" />
        <h1>{challenge ? 'Enter your code' : 'Staff sign in'}</h1>
        <p className="badge waiting">Prototype, sample data</p>
        {login.failure && <p className="banner problem" role="alert">{login.failure}</p>}
        <form onSubmit={login.submit} noValidate>
          {challenge
            ? (
              <>
                <p>Two-step sign-in is required for all staff. A real system reads this from your authenticator app or passkey. Demo code: <strong>{login.code}</strong></p>
                <Field field={{ key: 'code', label: '6-digit code', autoComplete: 'one-time-code' }} value={values.code} error={errors.code} onChange={login.set('code')} />
              </>
            )
            : (
              <>
                <Field field={{ key: 'email', label: 'Email', type: 'email', autoComplete: 'username' }} value={values.email} error={errors.email} onChange={login.set('email')} />
                <Field field={{ key: 'password', label: 'Password' }} value={values.password} error={errors.password} onChange={login.set('password')}>
                  {props => (
                    <div className="password">
                      <input {...props} type={login.show ? 'text' : 'password'} autoComplete="current-password" value={values.password} onChange={event => login.set('password')(event.target.value)} />
                      <button type="button" className="icon-btn" aria-label={login.show ? 'Hide password' : 'Show password'} aria-pressed={login.show} onClick={login.toggleShow}>
                        {login.show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                      </button>
                    </div>
                  )}
                </Field>
              </>
            )}
          <Field field={{ key: 'remember', type: 'checkbox', label: 'Keep me signed in on this device' }} value={values.remember} onChange={login.set('remember')} />
          <button type="submit" className="btn primary wide" disabled={login.busy}>{login.busy ? 'Signing in…' : challenge ? 'Confirm code' : 'Sign in'}</button>
          {challenge && <button type="button" className="btn wide" onClick={login.back}>Use another account</button>}
        </form>
      </section>

      <section className="card">
        <h2>Demo accounts</h2>
        <p><strong>Sign-in is not functional yet.</strong> Use these demo accounts to see the UI. They are for development only, not real administrator accounts. Password for all of them: <strong>{login.password}</strong></p>
        <ul className="rows">
          {login.accounts.map(user => (
            <li key={user.id}>
              <span><strong>{user.name}</strong><span className="help">{describeUser(user)}{user.office !== 'all' && `, ${user.office}`}</span></span>
              <button type="button" className="btn" onClick={() => login.fill(user)}>Use<span className="visually-hidden"> {user.name}</span></button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
