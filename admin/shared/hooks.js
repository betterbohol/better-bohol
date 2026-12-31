import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react'
import { subscribe, version } from '../core/db.js'
import { currentUser } from '../core/services/authService.js'

// Filled in by FeedbackProvider: { toast(message, tone), ask(dialog) }
export const FeedbackContext = createContext(null)
export const useFeedback = () => useContext(FeedbackContext)

export const useDb = () => useSyncExternalStore(subscribe, version)

export function useSession() {
  useDb()
  return currentUser()
}

// Loads through a service and loads again after any change. Works the same once services call an API.
// retry loads once more; replace shows an answer that a change already gave.
export function useQuery(load, deps = []) {
  const revision = useDb()
  const key = JSON.stringify(deps)
  const [state, setState] = useState({})
  const [attempt, setAttempt] = useState(0)
  const retry = () => { setState({}); setAttempt(count => count + 1) }
  const replace = data => setState({ key, data })

  useEffect(() => {
    let alive = true
    Promise.resolve().then(load).then(
      data => alive && setState({ key, data }),
      error => alive && setState({ key, error }),
    )
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load is recreated each render; the deps key controls when to reload.
  }, [revision, key, attempt])

  if (state.key !== key) return { loading: true, retry, replace }
  return { loading: false, data: state.data, error: state.error, retry, replace }
}

// Runs a change: blocks double clicks, shows the result and keeps field errors.
export function useAction() {
  const { toast } = useFeedback()
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})

  async function run(work, success) {
    setBusy(true)
    setErrors({})
    try {
      const result = await work()
      if (success) toast(success)
      return result ?? true
    } catch (error) {
      setErrors(error.fields || {})
      toast(error.message, 'problem')
      return null
    } finally {
      setBusy(false)
    }
  }

  return { run, busy, errors, setErrors }
}
