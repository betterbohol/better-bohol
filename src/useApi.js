import { useEffect, useState } from 'react'
import { useSession } from './session.jsx'

// Results are kept until the page is reloaded, so Back shows them at once
// and returns to the same place. They are still refreshed each time.
const cache = new Map()
const timeLimit = 10000

// const { data, code, loading, retry } = useApi('/api/news')
// code is the HTTP error code, or 'offline' when there is no connection.
// It is 504 when there is no answer within the time limit.
export function useApi(url) {
  // Undefined until Clerk has loaded. Public data must not wait for that: Clerk can be slow, blocked or down.
  const { getToken, isSignedIn } = useSession()
  const signedIn = Boolean(isSignedIn)
  const [state, setState] = useState({ url: null })
  const [attempt, setAttempt] = useState(0)

  function retry() {
    setState({ url: null })
    setAttempt(current => current + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      let response
      try {
        // Signed-in requests carry the Clerk session so the API knows who is asking.
        const token = signedIn ? await getToken().catch(() => null) : null
        if (controller.signal.aborted) return
        response = await fetch(url, { signal: controller.signal, headers: token ? { Authorization: `Bearer ${token}` } : {} })
      } catch {
        if (!controller.signal.aborted && !cache.has(url)) setState({ url, code: 'offline' })
        return
      }
      const body = response.ok && await response.json().catch(() => null)
      if (controller.signal.aborted) return
      if (body) cache.set(url, body)
      else cache.delete(url)
      // A successful answer that cannot be read is a server problem.
      setState(body ? { url, data: body } : { url, code: response.ok ? 502 : response.status })
    }
    // Stops everything load() waits for: the session, the answer and its body.
    const timer = setTimeout(() => {
      if (controller.signal.aborted) return
      controller.abort()
      if (!cache.has(url)) setState({ url, code: 504 })
    }, timeLimit)
    load().finally(() => clearTimeout(timer))
    return () => controller.abort()
  }, [url, signedIn, attempt, getToken])

  // A result for an earlier address counts as still loading.
  if (state.url === url) return { ...state, loading: false, retry }
  return cache.has(url) ? { data: cache.get(url), loading: false, retry } : { loading: true, retry }
}
