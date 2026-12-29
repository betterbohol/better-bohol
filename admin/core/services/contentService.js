// Create, review, publish, archive and delete content, including alerts.
// Each function is one future API call. The checks here are the ones the server must repeat.
import { emptyData, fieldsFor, isBlank, TYPES, validate } from '../contentTypes.js'
import { log, newId, nowIso, now, read, ServiceError, write } from '../db.js'
import { can, touchedBy } from '../permissions.js'
import { addVersion, archiveRecord, goLive, reopenForReview, uniqueSlug } from '../workflow.js'
import { requireUser } from './authService.js'

const find = (db, id) => {
  const record = db.records.find(item => item.id === id)
  if (!record) throw new ServiceError('This item no longer exists. It may have been deleted.', 'missing')
  return record
}

const check = (type, data, stage, media) => {
  const errors = validate(type, data, stage, media)
  if (Object.keys(errors).length) throw new ServiceError('Fix the marked fields, then try again.', 'invalid', errors)
}

const need = (ability, record, message) => {
  const user = requireUser()
  if (!can(user, ability, record)) throw new ServiceError(message || 'Your role cannot do this.', 'forbidden')
  return user
}

const expect = (record, stages, message) => {
  if (!stages.includes(record.stage)) throw new ServiceError(message, 'state')
}

// Loads one record, applies the change, stamps and logs it.
const change = (id, action, work) => write(db => {
  const record = find(db, id)
  const detail = work(record, db)
  record.updatedAt = nowIso()
  record.revision++
  log(db, requireUser(), action, record.data.title, detail || '')
  return record
})

export const list = type => {
  requireUser('content.view')
  return read(db => db.records.filter(record => !type || record.type === type))
}

export const get = id => {
  requireUser('content.view')
  return read(db => db.records.find(record => record.id === id) || null)
}

const clean = (type, data) => {
  const result = { ...emptyData(type), ...data }
  for (const field of fieldsFor(type)) {
    if (field.type === 'list' || field.type === 'tags') result[field.key] = result[field.key].map(item => item.trim()).filter(Boolean)
    else if (field.type === 'text' || field.type === 'url') result[field.key] = String(result[field.key]).trim()
  }
  return result
}

export const create = (type, input) => write(db => {
  const data = clean(type, input)
  const user = need('content.create', { office: data.office }, `You can only add items for ${requireUser().office}.`)
  if (type === 'alerts' && !can(user, 'alert.manage')) throw new ServiceError('Only an Editor or Super Admin can prepare alerts.', 'forbidden')
  check(type, data, 'draft')
  const record = {
    id: newId(type), type, office: data.office || user.office.replace('all', 'Provincial information'), ownerId: user.id,
    stage: 'draft', data, live: null, liveAt: '', publishAt: '', takeDownAt: '', everPublic: false, revision: 1,
    versions: [], comments: [], contributors: [user.id], pastWriters: [], submittedBy: '', submittedAt: '', archive: null,
    deleteRequest: null, checkedAt: '', createdAt: nowIso(), updatedAt: nowIso(),
  }
  record.data.slug = uniqueSlug(db.records, record)
  addVersion(record, user, 'First draft', nowIso())
  db.records.unshift(record)
  log(db, user, `created ${TYPES[type].singular}`, data.title)
  return record
})

export const save = (id, input, { revision, note = 'Edited' } = {}) => change(id, 'saved a draft', (record, db) => {
  const user = need('content.edit', record)
  expect(record, ['draft', 'in_review', 'approved', 'scheduled', 'published'], 'Restore this item before editing it.')
  if (revision !== undefined && revision !== record.revision) {
    throw new ServiceError('Someone else saved a newer version while you were editing.', 'conflict')
  }
  const data = clean(record.type, { ...record.data, ...input })
  if (data.office !== record.office) need('content.edit', { ...record, office: data.office }, 'You cannot move this to another office.')
  check(record.type, data, 'draft')
  record.data = data
  record.office = data.office || record.office
  record.data.slug = uniqueSlug(db.records, record)
  // A new edit needs a new review. The published copy stays as it is.
  record.stage = 'draft'
  record.publishAt = ''
  record.submittedBy = ''
  if (!record.contributors.includes(user.id)) record.contributors.push(user.id)
  addVersion(record, user, note, nowIso())
})

export const submit = id => change(id, 'sent for review', (record, db) => {
  const user = need('content.edit', record)
  expect(record, ['draft'], 'Only a draft can be sent for review.')
  check(record.type, record.data, 'send', db.media)
  record.stage = 'in_review'
  record.submittedBy = user.id
  record.submittedAt = nowIso()
  record.comments.forEach(comment => { comment.open = false })
})

export const addComment = (id, text, kind = 'note') => change(id, 'commented', record => {
  const user = requireUser('content.view')
  if (!text.trim()) throw new ServiceError('Write a comment first.', 'invalid', { comment: 'Write a comment first.' })
  record.comments.push({ id: newId('c'), at: nowIso(), by: user.name, text: text.trim(), kind, open: kind === 'return' })
})

const reviewer = record => {
  const user = requireUser()
  if (touchedBy(record, user)) throw new ServiceError('You wrote or sent this, so someone else has to check it.', 'forbidden')
  return need('content.review', record)
}

export const approve = id => change(id, 'approved', (record, db) => {
  const user = reviewer(record)
  expect(record, ['in_review'], 'Only items in review can be approved.')
  check(record.type, record.data, 'send', db.media)
  record.stage = 'approved'
  record.approvedBy = user.id
  addVersion(record, user, 'Approved', nowIso())
})

export const requestChanges = (id, comment) => change(id, 'asked for changes', record => {
  const user = reviewer(record)
  expect(record, ['in_review', 'approved'], 'Only items in review can be sent back.')
  if (!comment.trim()) throw new ServiceError('Say what needs to change.', 'invalid', { comment: 'Say what needs to change.' })
  record.comments.push({ id: newId('c'), at: nowIso(), by: user.name, text: comment.trim(), kind: 'return', open: true })
  record.stage = 'draft'
  record.submittedBy = ''
  return comment.trim()
})

// No publishAt means now. Leaving takeDownAt out keeps the saved one; '' removes it.
export const publish = (id, { publishAt = '', takeDownAt } = {}) => change(id, 'published', (record, db) => {
  const user = need('content.publish', record)
  expect(record, ['approved', 'scheduled'], 'This needs approval from a second person before it can be published.')
  check(record.type, record.data, 'send', db.media)
  if (publishAt && !(new Date(publishAt).getTime() > now())) {
    throw new ServiceError('That publish time has passed.', 'invalid', { publishAt: 'Choose a time in the future.' })
  }
  const down = takeDownAt ?? record.takeDownAt
  if (down && new Date(down).getTime() <= Math.max(now(), new Date(publishAt || 0).getTime())) {
    throw new ServiceError('The take-down time must be after the publish time.', 'invalid', { takeDownAt: 'Choose a later time.' })
  }
  record.takeDownAt = down
  if (publishAt) {
    record.stage = 'scheduled'
    record.publishAt = publishAt
    return 'scheduled'
  }
  goLive(record, nowIso())
  if (record.type === 'services' || record.type === 'offices') record.checkedAt = nowIso()
  addVersion(record, user, 'Published', nowIso())
})

export const unpublish = id => change(id, 'unpublished', record => {
  need('content.publish', record)
  if (!record.live && record.stage !== 'scheduled') throw new ServiceError('This is not public.', 'state')
  record.live = null
  record.liveAt = ''
  reopenForReview(record)
})

export const archive = (id, { reason, replacementUrl = '' }) => change(id, 'archived', record => {
  const user = need('content.publish', record)
  if (!reason) throw new ServiceError('Choose a reason.', 'invalid', { reason: 'Choose a reason.' })
  archiveRecord(record, reason, user.name, nowIso(), replacementUrl.trim())
  return reason
})

export const restore = id => change(id, 'restored from the archive', record => {
  need('content.publish', record)
  expect(record, ['archived'], 'This is not in the archive.')
  // Restoring gives a draft, so it is reviewed again before the public sees it.
  reopenForReview(record)
  record.archive = null
  record.live = null
  record.liveAt = ''
  record.takeDownAt = ''
  if (record.data.endsAt && new Date(record.data.endsAt).getTime() <= now()) record.data.endsAt = ''
})

export const restoreVersion = (id, n) => change(id, 'restored an older version', (record, db) => {
  const user = need('content.edit', record)
  expect(record, ['draft', 'in_review', 'approved', 'scheduled', 'published'], 'Restore this item from the archive first.')
  const old = record.versions.find(item => item.n === n)
  if (old.data.office !== record.office) need('content.edit', { ...record, office: old.data.office }, 'That version belongs to another office.')
  record.data = structuredClone(old.data)
  record.data.slug = uniqueSlug(db.records, record) // Another item may have taken the old address.
  record.office = record.data.office || record.office
  reopenForReview(record)
  if (!record.contributors.includes(user.id)) record.contributors.push(user.id)
  addVersion(record, user, `Restored version ${n}`, nowIso())
  return `version ${n}`
})

export const markChecked = id => change(id, 'checked against its source', record => {
  need('content.publish', record)
  if (!record.live?.sourceUrl) throw new ServiceError('Add a source link and publish it first.', 'invalid')
  record.checkedAt = nowIso()
})

// Drafts that were never public can be deleted by the person who writes them.
export const remove = id => write(db => {
  const record = find(db, id)
  const user = need('content.delete-draft', record, 'Only drafts that were never published can be deleted this way.')
  db.records = db.records.filter(item => item.id !== id)
  log(db, user, 'deleted a draft', record.data.title)
  return record
})

// Anything that has been public needs two Super Admins: one asks, another confirms.
export const requestDelete = id => change(id, 'asked to delete for good', record => {
  const user = need('content.delete-public', record, 'Only a Super Admin can delete published content.')
  record.deleteRequest = { by: user.id, name: user.name, at: nowIso() }
})

export const cancelDelete = id => change(id, 'cancelled a delete request', record => {
  need('content.delete-public', record)
  record.deleteRequest = null
})

export const confirmDelete = id => write(db => {
  const record = find(db, id)
  const user = need('content.delete-public', record, 'Only a Super Admin can delete published content.')
  if (!record.deleteRequest) throw new ServiceError('Nobody has asked to delete this.', 'state')
  if (record.deleteRequest.by === user.id) throw new ServiceError('A second Super Admin has to confirm this.', 'forbidden')
  db.records = db.records.filter(item => item.id !== id)
  log(db, user, 'deleted for good', record.data.title, `asked by ${record.deleteRequest.name}`)
  return record
})

// Alerts skip the separate publish step: the second person's confirmation puts them live.
export const confirmAlert = id => change(id, 'confirmed an alert', (record, db) => {
  const user = need('alert.manage', record)
  if (touchedBy(record, user)) throw new ServiceError('You prepared this alert, so a second person has to confirm it.', 'forbidden')
  expect(record, ['in_review'], 'This alert is not waiting for confirmation.')
  check(record.type, record.data, 'send', db.media)
  record.approvedBy = user.id
  goLive(record, nowIso())
  addVersion(record, user, 'Confirmed and sent', nowIso())
})

export const endAlert = id => change(id, 'ended an alert', record => {
  const user = need('alert.manage', record)
  archiveRecord(record, 'ended', user.name, nowIso())
})

export const missingFields = (type, data) => fieldsFor(type).filter(field => (field.required || field.requiredToSend) && isBlank(field, data[field.key]))
