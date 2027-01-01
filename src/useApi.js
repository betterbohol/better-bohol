import { useEffect, useState } from 'react'
import { answerFor, dropAnswer, forgetOthers, keepAnswer, mayShow } from './apiAnswers.js'
import { useSession } from './session.jsx'

// const { data, code, loading, retry } = useApi('/api/news')
// code is the HTTP error code, or 'offline' when there is no connection.
// An answer from before shows at once, and is still refreshed each time.
export function useApi(url) {
  // Undefined until Clerk has loaded. Public data must not wait for that: Clerk can be slow, blocked or down.
  const { getToken, userId } = useSession()
  const person = userId || ''
  const [state, setState] = useState({ url: null })
  const [attempt, setAttempt] = useState(0)

  function retry() {
    setState({ url: null })
    setAttempt(current => current + 1)
  }

  useEffect(() => {
    forgetOthers(person)
    const controller = new AbortController()
    async function load() {
      let response, token
      try {
        // Signed-in requests carry the Clerk session so the API knows who is asking.
        token = person ? await getToken().catch(() => null) : null
        if (controller.signal.aborted) return
        response = await fetch(url, { signal: controller.signal, headers: token ? { Authorization: `Bearer ${token}` } : {} })
      } catch {
        if (!controller.signal.aborted && !answerFor(url, person)) setState({ url, person, code: 'offline' })
        return
      }
      const body = response.ok && await response.json().catch(() => null)
      if (controller.signal.aborted) return
      // A successful answer that cannot be read is a server problem.
      const answer = { url, person: token ? person : '', ...(body ? { data: body } : { code: response.ok ? 502 : response.status }) }
      if (body) keepAnswer(answer)
      else dropAnswer(url)
      setState(answer)
    }
    load()
    return () => controller.abort()
  }, [url, person, attempt, getToken])

  // A result for an earlier address or another person counts as still loading.
  const answer = state.url === url && mayShow(state, person) ? state : answerFor(url, person)
  return answer ? { data: answer.data, code: answer.code, loading: false, retry } : { loading: true, retry }
}
