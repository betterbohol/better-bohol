// The mock database. It lives in this browser only: nothing is sent to a server.
// Replace the functions in services/ with API calls and this file goes away.
import { createSeed, VERSION } from './seed.js'
import { applySchedules } from './workflow.js'

const KEY = 'bb-admin-db'

export class ServiceError extends Error {
  constructor(message, code = 'error', fields = {}) {
    super(message)
    this.code = code
    this.fields = fields
  }
}

export const memoryStorage = () => {
  const map = new Map()
  return { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, String(value)), removeItem: key => map.delete(key) }
}

const env = {
  storage: typeof window === 'undefined' ? memoryStorage() : window.localStorage,
  latency: 120,
  now: () => Date.now(),
  offline: false,
}
let cache = null
let revision = 0
const listeners = new Set()

export function configure(options) {
  Object.assign(env, options)
  cache = null
}

export const storage = () => env.storage
export const nowIso = () => new Date(env.now()).toISOString()
export const now = () => env.now()
export const newId = prefix => `${prefix}-${env.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
export const isSimulatingOffline = () => env.offline
export function setOffline(value) {
  env.offline = value
  notify()
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const version = () => revision
export function notify() {
  revision++
  listeners.forEach(listener => listener())
}

function persist(db) {
  try {
    env.storage.setItem(KEY, JSON.stringify(db))
  } catch {
    throw new ServiceError('This browser is out of space, so nothing was saved. Remove some uploaded pictures and try again.', 'quota')
  }
}

export function getDb() {
  if (!cache) {
    try {
      const saved = JSON.parse(env.storage.getItem(KEY))
      if (saved?.version === VERSION) cache = saved
    } catch {
      // Unreadable data is replaced with the sample data.
    }
    if (!cache) {
      cache = createSeed(env.now())
      persist(cache)
    }
  }
  return cache
}

// Another tab saved: read again.
export function reload() {
  cache = null
  notify()
}

export function reset() {
  env.storage.removeItem(KEY)
  cache = null
  notify()
}

export function log(db, actor, action, target = '', detail = '') {
  db.activity.unshift({ id: newId('log'), at: nowIso(), userId: actor?.id || '', userName: actor?.name || 'System', action, target, detail })
  db.activity.length = Math.min(db.activity.length, 300)
}

const wait = () => (env.latency ? new Promise(resolve => setTimeout(resolve, env.latency)) : null)

export async function read(select) {
  await wait()
  return structuredClone(select(getDb()))
}

// All changes go through here: a failed change saves nothing.
export async function write(change) {
  await wait()
  if (env.offline || globalThis.navigator?.onLine === false) {
    throw new ServiceError('You are offline. Your text is kept on this device. Try again when the signal is back.', 'offline')
  }
  const db = structuredClone(getDb())
  const result = change(db)
  persist(db)
  cache = db
  notify()
  return structuredClone(result ?? null)
}

// Publishes and archives whatever fell due since the last look.
export function runSchedules() {
  const db = structuredClone(getDb())
  const changed = applySchedules(db.records, env.now())
  if (!changed.length) return 0
  for (const [record, what] of changed) log(db, null, what, record.data.title)
  persist(db)
  cache = db
  notify()
  return changed.length
}
