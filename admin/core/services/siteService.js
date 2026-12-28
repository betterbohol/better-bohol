// Pictures, outside data, town portals, people and settings. Each function is one future API call.
import { DUTIES, ROLES } from '../constants.js'
import { slugify, validUrl } from '../contentTypes.js'
import { log, newId, nowIso, read, ServiceError, write } from '../db.js'
import { can, PERMISSIONS } from '../permissions.js'
import { requireUser } from './authService.js'

const invalid = (fields, message = 'Fix the marked fields, then try again.') => new ServiceError(message, 'invalid', fields)
const forbidden = message => new ServiceError(message, 'forbidden')

const find = (list, id) => {
  const item = list.find(entry => entry.id === id)
  if (!item) throw new ServiceError('This item no longer exists.', 'missing')
  return item
}

// ---- Pictures ----

const needsMatch = count => (count === 1 ? '1 place needs a person to match it.' : `${count} places need a person to match them.`)

export const listMedia = () => {
  requireUser()
  return read(db => db.media)
}

export const mediaUse = (db, id) => db.records.filter(record => record.data.image === id || record.live?.image === id)

export const saveMedia = input => write(db => {
  const user = requireUser('media.upload')
  const errors = {}
  if (!input.title?.trim()) errors.title = 'Give the picture a name.'
  if (!input.src) errors.src = 'Choose a picture file.'
  if (Object.keys(errors).length) throw invalid(errors)
  const fields = {
    title: input.title.trim(), alt: input.alt?.trim() || '', caption: input.caption?.trim() || '', credit: input.credit?.trim() || '',
    consent: input.consent || 'none-needed', tags: input.tags || [], src: input.src, fileName: input.fileName || 'picture',
  }
  if (input.id) {
    const item = find(db.media, input.id)
    Object.assign(item, fields)
    log(db, user, 'edited a picture', item.title)
    return item
  }
  const item = { id: newId('m'), ...fields, uploadedAt: nowIso(), uploadedBy: user.name, archived: false }
  db.media.unshift(item)
  log(db, user, 'added a picture', item.title)
  return item
})

export const archiveMedia = (id, archived) => write(db => {
  const user = requireUser('media.delete')
  const item = find(db.media, id)
  item.archived = archived
  log(db, user, archived ? 'archived a picture' : 'restored a picture', item.title)
  return item
})

export const removeMedia = id => write(db => {
  const user = requireUser('media.delete')
  const item = find(db.media, id)
  const used = mediaUse(db, id)
  if (used.length) throw new ServiceError(`This picture is used in ${used.length} item${used.length === 1 ? '' : 's'}, such as “${used[0].data.title}”. Change those first.`, 'in-use')
  db.media = db.media.filter(entry => entry.id !== id)
  log(db, user, 'deleted a picture', item.title)
  return item
})

// ---- Outside data ----

export const listConnections = () => {
  requireUser('connections')
  return read(db => ({ connections: db.connections, matches: db.matches }))
}

export const saveConnection = input => write(db => {
  const user = requireUser('connections')
  const errors = {}
  if (!input.name?.trim()) errors.name = 'Name the source.'
  if (!validUrl(input.url)) errors.url = 'Enter a full link, starting with https://'
  if (!input.purpose?.trim()) errors.purpose = 'Say what it is used for.'
  if (Object.keys(errors).length) throw invalid(errors)
  if (input.id) {
    const item = find(db.connections, input.id)
    Object.assign(item, { name: input.name.trim(), url: input.url.trim(), purpose: input.purpose.trim() })
    log(db, user, 'edited a connection', item.name)
    return item
  }
  const item = { id: newId('con'), name: input.name.trim(), url: input.url.trim(), purpose: input.purpose.trim(), enabled: false, status: 'off', lastRunAt: '', lastGoodAt: '', records: 0, message: '' }
  db.connections.push(item)
  log(db, user, 'added a connection', item.name)
  return item
})

export const toggleConnection = id => write(db => {
  const user = requireUser('connections')
  const item = find(db.connections, id)
  item.enabled = !item.enabled
  item.status = item.enabled ? 'ok' : 'off'
  item.message = ''
  log(db, user, item.enabled ? 'turned on a connection' : 'turned off a connection', item.name)
  return item
})

// A pretend fetch. The flood feed fails the first time, to show that the old copy stays.
export const runConnection = id => write(db => {
  const user = requireUser('connections')
  const item = find(db.connections, id)
  if (!item.enabled) throw new ServiceError('Turn this connection on first.', 'state')
  const retried = item.status === 'failed'
  item.lastRunAt = nowIso()
  item.lastGoodAt = nowIso()
  const waiting = db.matches.filter(match => match.sourceId === id && !match.resolved).length
  item.status = waiting ? 'attention' : 'ok'
  item.message = waiting ? needsMatch(waiting) : ''
  if (!item.records || retried) item.records += 3
  log(db, user, 'ran a connection', item.name)
  return item
})

export const resolveMatch = (id, town) => write(db => {
  const user = requireUser('connections')
  const match = find(db.matches, id)
  if (!town) throw invalid({ town: 'Choose the town.' })
  match.resolved = town
  const source = find(db.connections, match.sourceId)
  const waiting = db.matches.filter(item => item.sourceId === source.id && !item.resolved).length
  source.status = waiting ? 'attention' : 'ok'
  source.message = waiting ? needsMatch(waiting) : ''
  log(db, user, 'matched a place', match.text, town)
  return match
})

export const removeConnection = id => write(db => {
  const user = requireUser('connections')
  const item = find(db.connections, id)
  db.connections = db.connections.filter(entry => entry.id !== id)
  db.matches = db.matches.filter(entry => entry.sourceId !== id)
  log(db, user, 'removed a connection', item.name)
  return item
})

// ---- Town portals ----

export const RESERVED_NAMES = ['admin', 'api', 'www', 'mail', 'staging', 'app', 'status']

export const listPortals = () => {
  requireUser('portals')
  return read(db => db.portals)
}

export const savePortal = input => write(db => {
  const user = requireUser('portals')
  const subdomain = slugify(input.subdomain)
  const errors = {}
  if (!input.town) errors.town = 'Choose a town.'
  if (!subdomain) errors.subdomain = 'Enter an address name.'
  else if (RESERVED_NAMES.includes(subdomain)) errors.subdomain = 'This name is reserved. Choose another.'
  else if (db.portals.some(item => item.id !== input.id && item.subdomain === subdomain)) errors.subdomain = 'This address is already taken.'
  if (!input.contact?.trim()) errors.contact = 'Name a contact person.'
  if (!input.reviewOn) errors.reviewOn = 'Set a review date.'
  if (Object.keys(errors).length) throw invalid(errors)
  const fields = {
    town: input.town, subdomain, kind: input.kind || 'community', contact: input.contact.trim(),
    contactChecked: Boolean(input.contactChecked), saysWhoRuns: Boolean(input.saysWhoRuns), reviewOn: input.reviewOn,
  }
  if (input.id) {
    const item = find(db.portals, input.id)
    Object.assign(item, fields)
    if (item.status === 'live' && !(item.contactChecked && item.saysWhoRuns)) item.status = 'paused'
    log(db, user, 'edited a town portal', item.town)
    return item
  }
  const item = { id: newId('p'), ...fields, status: 'requested', requestedAt: nowIso() }
  db.portals.unshift(item)
  log(db, user, 'recorded a portal request', item.town)
  return item
})

export const setPortalStatus = (id, status) => write(db => {
  const user = requireUser('portals')
  const item = find(db.portals, id)
  if (status === 'live' && !(item.contactChecked && item.saysWhoRuns)) {
    throw new ServiceError('Confirm the contact and that the site says who runs it first.', 'state')
  }
  item.status = status
  log(db, user, status === 'live' ? 'approved a town portal' : 'paused a town portal', item.town)
  return item
})

export const removePortal = id => write(db => {
  const user = requireUser('portals')
  const item = find(db.portals, id)
  db.portals = db.portals.filter(entry => entry.id !== id)
  log(db, user, 'removed a town portal', item.town)
  return item
})

// ---- People ----

export const listUsers = () => {
  requireUser('users')
  return read(db => db.users)
}

const ADMIN_ROLES = ['admin', 'superadmin']
const isSensitive = (role, custom) => ADMIN_ROLES.includes(role) || PERMISSIONS.some(item => item.sensitive && custom[item.key] === true)

// Why this person may not change that one, or ''.
export function cannotManage(actor, target) {
  if (!can(actor, 'users')) return 'Your role cannot manage people.'
  if (target.id === actor.id) return 'Nobody can change their own access.'
  if (actor.role !== 'superadmin' && ADMIN_ROLES.includes(target.role)) return 'Only a Super Admin can change an administrator.'
  return ''
}

// Raising someone to Super Admin takes two of them, so the last two have to stay.
const confirmers = users => users.filter(user => user.status === 'active' && user.role === 'superadmin' && can(user, 'users'))
const KEEP_TWO = 'At least two Super Admins are needed to confirm each other’s changes. Add another one first.'

// Why this person cannot be paused, removed or given a lower role now, or ''.
export const mustStay = (users, person) => {
  const list = confirmers(users)
  return list.length <= 2 && list.some(user => user.id === person.id) ? KEEP_TWO : ''
}

const checkStays = (db, user) => {
  const reason = mustStay(db.users, user)
  if (reason) throw forbidden(reason)
}

const staysConfirmer = (user, next) => confirmers([{ ...user, ...next }]).length > 0

function checkGrant(actor, input) {
  if (!ROLES[input.role]) throw invalid({ role: 'Choose a role.' })
  if (isSensitive(input.role, input.custom) && actor.role !== 'superadmin') {
    throw forbidden('Only a Super Admin can give administrator roles or sensitive permissions.')
  }
  // Everything else an Administrator may already hand out by choosing a role.
}

const access = input => ({
  role: input.role,
  office: input.office || 'all',
  duties: (input.duties || []).filter(name => DUTIES[name]),
  custom: Object.fromEntries(Object.entries(input.custom || {}).filter(([, value]) => typeof value === 'boolean')),
})

export const invite = input => write(db => {
  const actor = requireUser('users')
  const email = input.email?.trim().toLowerCase() || ''
  const errors = {}
  if (!input.name?.trim()) errors.name = 'Enter their name.'
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter an email address.'
  else if (db.users.some(user => user.email === email)) errors.email = 'Someone already uses this email.'
  if (Object.keys(errors).length) throw invalid(errors)
  const next = access(input)
  checkGrant(actor, next)
  const sensitive = isSensitive(next.role, next.custom)
  const user = {
    id: newId('u'), name: input.name.trim(), email, ...(sensitive ? { role: 'viewer', office: next.office, duties: [], custom: {} } : next),
    status: 'invited', twoStep: false, lastActiveAt: '', pending: sensitive ? { ...next, by: actor.id, byName: actor.name } : null,
  }
  db.users.push(user)
  log(db, actor, 'invited a person', user.name)
  return user
})

export const setAccess = (id, input) => write(db => {
  const actor = requireUser('users')
  const user = find(db.users, id)
  const reason = cannotManage(actor, user)
  if (reason) throw forbidden(reason)
  const next = access(input)
  checkGrant(actor, next)
  if (!staysConfirmer(user, next)) checkStays(db, user)
  // Raising someone to administrator, or giving a sensitive permission, waits for a second person.
  const raises = isSensitive(next.role, next.custom) && (next.role !== user.role || PERMISSIONS.some(item => item.sensitive && next.custom[item.key] && !user.custom[item.key]))
  if (raises) {
    user.pending = { ...next, by: actor.id, byName: actor.name }
    log(db, actor, 'asked to raise access', user.name, ROLES[next.role])
  } else {
    Object.assign(user, next, { pending: null })
    const custom = Object.entries(next.custom).map(([key, value]) => `${value ? 'allow' : 'block'} ${key}`)
    log(db, actor, 'changed access', user.name, [ROLES[next.role], ...custom].join(', '))
  }
  return user
})

export const confirmAccess = (id, accept) => write(db => {
  const actor = requireUser('users')
  const user = find(db.users, id)
  if (!user.pending) throw new ServiceError('There is nothing to confirm.', 'state')
  if (actor.role !== 'superadmin') throw forbidden('Only a Super Admin can confirm this.')
  if (accept && (user.pending.by === actor.id || user.id === actor.id)) throw forbidden('A second Super Admin has to confirm this.')
  if (accept) {
    const { by, byName, ...next } = user.pending
    if (!staysConfirmer(user, next)) checkStays(db, user)
    Object.assign(user, next)
  }
  user.pending = null
  log(db, actor, accept ? 'confirmed new access' : 'rejected new access', user.name)
  return user
})

export const setStatus = (id, status) => write(db => {
  const actor = requireUser('users')
  const user = find(db.users, id)
  const reason = cannotManage(actor, user)
  if (reason) throw forbidden(reason)
  if (status !== 'active') checkStays(db, user)
  user.status = status
  log(db, actor, status === 'paused' ? 'paused an account' : 'resumed an account', user.name)
  return user
})

export const removeUser = id => write(db => {
  const actor = requireUser('users')
  const user = find(db.users, id)
  const reason = cannotManage(actor, user)
  if (reason) throw forbidden(reason)
  checkStays(db, user)
  db.users = db.users.filter(entry => entry.id !== id)
  log(db, actor, 'removed a person', user.name)
  return user
})

// ---- Settings and log ----

export const getSettings = () => read(db => db.settings)

export const saveSettings = settings => write(db => {
  const actor = requireUser('settings')
  const bad = settings.homepage.links.find(line => !validUrl(line.split('|')[1]?.trim()))
  if (bad) throw invalid({ links: `Write each link as “Name | https://address”. Check: ${bad}` })
  if (!settings.homepage.overview.trim()) throw invalid({ overview: 'Write one line about the site.' })
  db.settings = settings
  log(db, actor, 'changed settings')
  return settings
})

export const listActivity = () => {
  requireUser('activity')
  return read(db => db.activity)
}
