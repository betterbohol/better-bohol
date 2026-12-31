// Stands in for the backend. It lives in this browser only: nothing is sent to a server.
// Replace the functions in services/ with API calls and this file goes away: see docs/api.md.
import { applySchedules } from './workflow.js'

// Raise this when the saved shape changes: browsers then start again with nothing in them.
export const VERSION = 3
const KEY = 'bb-admin-db-3'
const OLD_KEY = 'bb-admin-db' // Held the sample data. Removed by "Delete everything" in Settings.

// Used when somebody is invited, and to point out accounts that nobody uses.
const PEOPLE = { role: 'author', office: 'all', idleDays: '90' }

// What a new browser starts with: settings, and no content or people.
export const createEmpty = () => ({
  version: VERSION,
  users: [], media: [], records: [], reports: [], applications: [], connections: [], matches: [], portals: [], activity: [],
  settings: {
    homepage: {
      overview: 'News, services and information for Bohol.',
      featured: [],
      links: ['Province of Bohol | https://bohol.gov.ph', 'Open Data Philippines | https://data.gov.ph'],
    },
    modules: { news: true, services: true, offices: true, events: true, documents: true, alerts: true, reports: true, applications: false },
    people: { ...PEOPLE },
    retention: { reports: '1 year after closing', staff: '1 year after leaving' },
  },
  // Home layouts, kept apart: what each person made, and what a role starts with when it is not the built-in one.
  dashboards: { users: {}, roles: {} },
  // Counted by the public site once the API can receive them.
  searches: [], feedback: { yes: 0, no: 0 },
})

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

const safeStorage = () => { try { const store = window.localStorage; store.setItem('__bb_probe', '1'); store.removeItem('__bb_probe'); return store } catch { return memoryStorage() } } const env = {
  storage: typeof window === 'undefined' ? memoryStorage() : safeStorage(),
  latency: 120,
  now: () => Date.now(),
  offline: false,
  start: createEmpty, // The tests start with sample data instead.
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
      // Unreadable data cannot be used: start again.
    }
    if (!cache) {
      cache = env.start(env.now())
      persist(cache)
    }
    // Added later. Raising VERSION would delete what people already wrote.
    cache.dashboards ??= { users: {}, roles: {} }
    cache.settings.people ??= { ...PEOPLE }
  }
  return cache
}

// How full this browser's storage is. Browsers allow about 5 million characters for a site.
export const storageUse = () => ({ used: (env.storage.getItem(KEY) || '').length, limit: 5_000_000 })

// Another tab saved: read again.
export function reload() {
  cache = null
  notify()
}

// Deletes everything except the people given.
export function reset(users) {
  env.storage.removeItem(OLD_KEY)
  const db = { ...env.start(env.now()), users }
  persist(db)
  cache = db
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
export function commit(change) {
  const db = structuredClone(getDb())
  const result = change(db)
  persist(db)
  cache = db
  notify()
  return structuredClone(result ?? null)
}

export async function write(change) {
  await wait()
  if (env.offline || globalThis.navigator?.onLine === false) {
    throw new ServiceError('You are offline. Your text is kept on this device. Try again when the signal is back.', 'offline')
  }
  return commit(change)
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
