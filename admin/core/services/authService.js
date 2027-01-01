// Who is using the admin. Clerk signs people in: see ClerkGate. This only tells the rest of the
// admin who that is, and what they may do. The backend will answer that instead: see docs/api.md.
import { commit, getDb, nowIso, reset, ServiceError } from '../db.js'
import { removeDrafts } from '../drafts.js'
import { can, whoCan } from '../permissions.js'

let userId = '' // Set on every page load, from the Clerk session.

// Everything is in this browser and nobody else sees it, so its user is Super Admin.
// The backend must never do this: there, a new account starts with no access.
const owner = ({ id, name, email, twoStep, role = 'superadmin' }) => ({
  id, name, email, twoStep, role, office: 'all', duties: [], custom: {}, status: 'active', lastActiveAt: nowIso(), pending: null,
})

// person: { id, name, email, twoStep }, from Clerk. Only LocalGate also gives a role. Someone invited here gets the access they were invited with.
export function startSession(person) {
  userId = person.id
  commit(db => {
    const known = db.users.find(user => user.id === person.id) || db.users.find(user => user.status === 'invited' && user.email === person.email.toLowerCase())
    if (!known) return void db.users.push(owner(person))
    Object.assign(known, person, { lastActiveAt: nowIso(), status: known.status === 'invited' ? 'active' : known.status })
  })
}

export function endSession() {
  userId = ''
}

export function currentUser() {
  const user = userId && getDb().users.find(item => item.id === userId)
  return user && user.status === 'active' ? user : null
}

export function requireUser(ability, record) {
  const user = currentUser()
  if (!user) throw new ServiceError('You are signed out. Sign in again. Your text is kept on this device.', 'signed-out')
  if (ability && !can(user, ability, record)) throw new ServiceError(`You cannot do this. It needs ${whoCan(ability)}.`, 'forbidden')
  return user
}

// Not a future API call: it only clears this browser.
export function deleteEverything() {
  reset([owner(requireUser('settings'))])
  removeDrafts()
}
