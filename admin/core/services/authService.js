// Mock sign-in. It only shows the flow: it protects nothing.
// The backend replaces this with server sessions.
import { getDb, log, newId, notify, now, ServiceError, storage, write } from '../db.js'
import { can, whoCan } from '../permissions.js'
import { DEMO_CODE, DEMO_PASSWORD } from '../seed.js'

const SESSION = 'bb-admin-session'
const TRIES = 'bb-admin-tries'
const LIMIT = 5
const LOCK_MS = 30000

let temporary = null // session for this tab only, when "remember me" is off

const tabStorage = () => (typeof window === 'undefined' ? null : window.sessionStorage)

function readSession() {
  try {
    return JSON.parse(tabStorage()?.getItem(SESSION) || storage().getItem(SESSION)) || temporary
  } catch {
    return null
  }
}

export function currentUser() {
  const session = readSession()
  const user = session && getDb().users.find(item => item.id === session.userId)
  return user && user.status === 'active' ? user : null
}

export function requireUser(ability, record) {
  const user = currentUser()
  if (!user) throw new ServiceError('You are signed out. Sign in again. Your text is kept on this device.', 'signed-out')
  if (ability && !can(user, ability, record)) throw new ServiceError(`You cannot do this. It needs ${whoCan(ability)}.`, 'forbidden')
  return user
}

function tries() {
  try {
    return JSON.parse(storage().getItem(TRIES)) || { count: 0, until: 0 }
  } catch {
    return { count: 0, until: 0 }
  }
}

const challenges = new Map()

export async function signIn(email, password) {
  await new Promise(resolve => setTimeout(resolve, 500))
  const state = tries()
  if (state.until > now()) throw new ServiceError(`Too many tries. Wait ${Math.ceil((state.until - now()) / 1000)} seconds, then try again.`, 'locked')
  const user = getDb().users.find(item => item.email === email.trim().toLowerCase())
  if (!user || password !== DEMO_PASSWORD) {
    const count = state.count + 1
    storage().setItem(TRIES, JSON.stringify(count >= LIMIT ? { count: 0, until: now() + LOCK_MS } : { count, until: 0 }))
    throw new ServiceError('The email or password is not right. Check both and try again.', 'invalid')
  }
  if (user.status === 'paused') throw new ServiceError('This account is paused. Ask an Administrator to resume it.', 'paused')
  storage().removeItem(TRIES)
  const challenge = newId('challenge')
  challenges.set(challenge, user.id)
  return { challenge }
}

function start(userId, remember) {
  const session = JSON.stringify({ userId, at: now() })
  temporary = null
  storage().removeItem(SESSION)
  tabStorage()?.removeItem(SESSION)
  if (remember) storage().setItem(SESSION, session)
  else if (tabStorage()) tabStorage().setItem(SESSION, session)
  else temporary = JSON.parse(session)
}

export async function verifyCode(challenge, code, remember) {
  const userId = challenges.get(challenge)
  if (!userId) throw new ServiceError('This sign-in expired. Enter your email and password again.', 'expired')
  if (code.trim() !== DEMO_CODE) throw new ServiceError('That code is not right. Check the 6 digits and try again.', 'invalid')
  challenges.delete(challenge)
  start(userId, remember)
  await write(db => {
    const user = db.users.find(item => item.id === userId)
    user.lastActiveAt = new Date(now()).toISOString()
    if (user.status === 'invited') user.status = 'active'
    log(db, user, 'signed in')
  })
  return currentUser()
}

// The only thing people change about themselves. Access is changed by an administrator.
export async function updateProfile(input) {
  const { id } = requireUser()
  const name = String(input.name || '').trim()
  const problem = !name ? 'Enter your name.' : name.length > 80 ? 'Use 80 characters or fewer.' : ''
  if (problem) throw new ServiceError(problem, 'invalid', { name: problem })
  return write(db => {
    const user = db.users.find(item => item.id === id)
    user.name = name
    log(db, user, 'changed their name')
    return user
  })
}

// Demo only: the "View as" menu. A real system has no such thing.
export async function viewAs(userId) {
  const remember = Boolean(storage().getItem(SESSION))
  start(userId, remember)
  notify()
}

export async function signOut() {
  temporary = null
  storage().removeItem(SESSION)
  tabStorage()?.removeItem(SESSION)
  notify()
}
