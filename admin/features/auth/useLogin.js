import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getDb } from '../../core/db.js'
import * as auth from '../../core/services/authService.js'
import { DEMO_CODE, DEMO_PASSWORD } from '../../core/seed.js'

export function useLogin() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [values, setValues] = useState({ email: '', password: '', code: '', remember: true })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [challenge, setChallenge] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  const set = key => value => {
    setValues(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: '' }))
  }

  async function submit(event) {
    event.preventDefault()
    const missing = {}
    if (challenge) {
      if (!/^\d{6}$/.test(values.code.trim())) missing.code = 'Enter the 6 digits.'
    } else {
      if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) missing.email = 'Enter your email address.'
      if (!values.password) missing.password = 'Enter your password.'
    }
    setErrors(missing)
    setFailure('')
    if (Object.keys(missing).length) {
      setTimeout(() => document.querySelector('.login [aria-invalid="true"]')?.focus(), 0)
      return
    }
    setBusy(true)
    try {
      if (challenge) {
        await auth.verifyCode(challenge, values.code, values.remember)
        navigate(state?.from || '/admin', { replace: true })
      } else {
        const next = await auth.signIn(values.email, values.password)
        setChallenge(next.challenge)
      }
    } catch (error) {
      setFailure(error.message)
      if (error.code === 'expired') setChallenge('')
    } finally {
      setBusy(false)
    }
  }

  return {
    values, errors, failure, challenge, show, busy, set, submit,
    toggleShow: () => setShow(current => !current),
    back: () => { setChallenge(''); setFailure('') },
    accounts: getDb().users.filter(user => user.status !== 'paused'),
    code: DEMO_CODE,
    password: DEMO_PASSWORD,
    fill: user => {
      setValues(current => ({ ...current, email: user.email, password: DEMO_PASSWORD }))
      setErrors({})
      setFailure('')
      setChallenge('')
    },
  }
}
