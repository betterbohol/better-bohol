// What each role may do. The backend must check the same rules: hiding a button is not protection.
import { DUTIES, ROLES } from './constants.js'

const role = (user, ...roles) => roles.includes(user.role)
const duty = (user, name) => user.role === 'superadmin' || Boolean(user.duties?.includes(name))

export const inScope = (user, record) => user.office === 'all' || !record?.office || record.office === user.office

// True when this person wrote or sent the current draft, so they may not approve it.
export const touchedBy = (record, user) => record.submittedBy === user.id || Boolean(record.contributors?.includes(user.id))

const writes = (user, record) =>
  inScope(user, record) && (role(user, 'editor', 'superadmin') || (user.role === 'author' && (!record || record.ownerId === user.id)))

const abilities = {
  'content.view': user => user.role !== 'admin',
  'content.create': (user, record) => inScope(user, record) && role(user, 'author', 'editor', 'superadmin'),
  'content.edit': writes,
  'content.review': (user, record) => inScope(user, record) && role(user, 'reviewer', 'editor', 'superadmin') && (!record || !touchedBy(record, user)),
  'content.publish': (user, record) => inScope(user, record) && role(user, 'editor', 'superadmin'),
  'content.delete-draft': (user, record) => writes(user, record) && !record?.everPublic,
  'content.delete-public': user => user.role === 'superadmin',
  'alert.manage': user => role(user, 'editor', 'superadmin'),
  'media.upload': user => role(user, 'author', 'editor', 'superadmin'),
  'media.delete': user => role(user, 'editor', 'superadmin'),
  reports: user => duty(user, 'caseworker'),
  applications: user => duty(user, 'caseworker'),
  connections: user => duty(user, 'datamanager'),
  portals: user => duty(user, 'portalmanager'),
  analytics: user => role(user, 'viewer', 'editor', 'admin', 'superadmin'),
  users: user => role(user, 'admin', 'superadmin'),
  activity: user => role(user, 'admin', 'superadmin'),
  settings: user => role(user, 'admin', 'superadmin'),
}

// The permissions a person can be given or refused on top of their role.
// sensitive ones can only be handed out by a Super Admin, with a second person.
export const PERMISSIONS = [
  { key: 'content.view', group: 'Content', label: 'See drafts' },
  { key: 'content.create', group: 'Content', label: 'Add new items' },
  { key: 'content.edit', group: 'Content', label: 'Edit any item of their office' },
  { key: 'content.review', group: 'Content', label: 'Approve or return items' },
  { key: 'content.publish', group: 'Content', label: 'Publish and archive' },
  { key: 'alert.manage', group: 'Content', label: 'Prepare and confirm alerts' },
  { key: 'media.upload', group: 'Content', label: 'Add pictures' },
  { key: 'media.delete', group: 'Content', label: 'Remove pictures' },
  { key: 'reports', group: 'Public requests', label: 'Answer reports' },
  { key: 'applications', group: 'Public requests', label: 'Process applications' },
  { key: 'connections', group: 'Data and places', label: 'Check outside data' },
  { key: 'portals', group: 'Data and places', label: 'Run town portals' },
  { key: 'analytics', group: 'Manage', label: 'See analytics' },
  { key: 'users', group: 'Manage', label: 'Manage people and permissions', sensitive: true },
  { key: 'activity', group: 'Manage', label: 'Read the activity log' },
  { key: 'settings', group: 'Manage', label: 'Change settings', sensitive: true },
  { key: 'content.delete-public', group: 'Manage', label: 'Delete published content for good', sensitive: true },
]

export const roleAllows = (user, ability, record) => Boolean(abilities[ability]?.(user, record))

export function can(user, ability, record) {
  if (!user) return false
  const custom = user.custom?.[ability]
  if (custom === false) return false
  if (custom !== true) return roleAllows(user, ability, record)
  // A custom permission never crosses offices or lets someone approve their own work.
  return inScope(user, record) && !(ability === 'content.review' && record && touchedBy(record, user))
}

const needs = {
  'content.view': 'a Viewer, Author, Reviewer, Editor or Super Admin',
  'content.create': 'an Author, Editor or Super Admin',
  'content.edit': 'the Author who wrote it, or an Editor or Super Admin of the same office',
  'content.review': 'a Reviewer, Editor or Super Admin who did not write it',
  'content.publish': 'an Editor or Super Admin of the same office',
  'alert.manage': 'an Editor or Super Admin',
  reports: 'someone with the Case worker duty',
  applications: 'someone with the Case worker duty',
  connections: 'someone with the Data manager duty',
  portals: 'someone with the Portal manager duty',
  analytics: 'a Viewer, Editor, Administrator or Super Admin',
  users: 'an Administrator or Super Admin',
  activity: 'an Administrator or Super Admin',
  settings: 'an Administrator or Super Admin',
}

export const whoCan = ability => needs[ability] || 'someone with more access'

export const describeUser = user => [
  ROLES[user.role],
  ...(user.duties || []).map(name => DUTIES[name]),
  ...(Object.keys(user.custom || {}).length ? ['custom permissions'] : []),
].join(', ')
