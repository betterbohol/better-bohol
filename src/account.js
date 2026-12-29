import { create } from 'zustand'

const nobody = { clerkId: null, person: null, code: null }

// The signed-in person as the backend knows them: { id, email, full_name, role }.
// const person = useAccount(state => state.person)
// code is the HTTP error code when the account could not be saved, or 'offline'.
export const useAccount = create((set, get) => ({
  ...nobody,
  // GET /api/me adds the Clerk account to the backend's database the first time.
  async save(clerkId, getToken) {
    set({ ...nobody, clerkId })
    let result
    try {
      const token = await getToken()
      const response = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } })
      const person = response.ok ? (await response.json().catch(() => null))?.item : null
      result = person ? { person } : { code: response.ok ? 502 : response.status }
    } catch {
      result = { code: 'offline' }
    }
    // Somebody else may have signed in while this was on its way.
    if (get().clerkId === clerkId) set(result)
  },
  clear: () => set(nobody),
}))
