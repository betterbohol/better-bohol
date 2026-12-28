// Every number and task on screen is worked out here from the records, so totals always agree.
import { TYPES } from './contentTypes.js'
import { can, inScope, touchedBy } from './permissions.js'
import { textOf } from './text.js'
import { recheckDue } from './workflow.js'

export const recordPath = record => `/admin/${record.type}/${record.id}`
export const dueDays = (iso, now) => Math.ceil((new Date(iso).getTime() - now) / 86400000)

export const dueLabel = days =>
  days < 0 ? `${-days} day${days === -1 ? '' : 's'} late` : days === 0 ? 'Today' : `In ${days} day${days === 1 ? '' : 's'}`

const mine = (db, user) => (can(user, 'content.view') ? db.records.filter(record => inScope(user, record)) : [])

export function tasksFor(db, user, now = Date.now()) {
  const tasks = []
  const add = (id, text, from, days, to, action) => tasks.push({ id, text, from, days, to, action })
  for (const record of mine(db, user)) {
    const { title } = record.data
    const from = TYPES[record.type].label
    if (record.deleteRequest && can(user, 'content.delete-public') && record.deleteRequest.by !== user.id) {
      add(`delete-${record.id}`, `Confirm deleting “${title}”`, from, 0, recordPath(record), 'Open')
    }
    if (record.type === 'alerts') {
      if (record.stage === 'in_review' && can(user, 'alert.manage') && !touchedBy(record, user)) add(record.id, `Confirm alert “${title}”`, from, 0, recordPath(record), 'Confirm')
      continue
    }
    if (record.stage === 'in_review' && can(user, 'content.review', record)) add(record.id, `Review “${title}”`, from, 0, `${recordPath(record)}/review`, 'Review')
    else if (record.stage === 'approved' && can(user, 'content.publish', record)) add(record.id, `Publish “${title}”`, from, 1, recordPath(record), 'Open')
    else if (record.stage === 'draft' && record.ownerId === user.id && record.comments.some(comment => comment.open)) add(record.id, `Make the changes asked on “${title}”`, from, 0, recordPath(record), 'Open')
    const recheck = recheckDue(record, now)
    if (recheck && recheck.days <= 14 && can(user, 'content.publish', record)) add(`check-${record.id}`, `Check “${title}” against its source`, from, recheck.days, recordPath(record), 'Check')
  }
  if (can(user, 'reports')) {
    for (const report of db.reports) {
      if (!['new', 'in_progress'].includes(report.status)) continue
      add(report.id, `Answer report ${report.id}, ${report.title.toLowerCase()}`, 'Reports', dueDays(report.dueAt, now), `/admin/reports/${report.id}`, 'Open')
    }
  }
  if (can(user, 'connections')) {
    for (const source of db.connections) {
      if (['failed', 'attention'].includes(source.status)) add(source.id, `Fix “${source.name}”`, 'Connections', 0, '/admin/connections', 'Open')
    }
  }
  if (can(user, 'portals')) {
    for (const portal of db.portals) {
      if (portal.status === 'requested') add(portal.id, `Check the portal request from ${portal.town}`, 'Portals', dueDays(portal.reviewOn, now), '/admin/portals', 'Open')
    }
  }
  if (can(user, 'users')) {
    for (const person of db.users) {
      if (person.pending && user.role === 'superadmin' && person.pending.by !== user.id) add(`access-${person.id}`, `Confirm new access for ${person.name}`, 'Users', 0, '/admin/users', 'Open')
    }
  }
  return tasks.sort((a, b) => a.days - b.days)
}

export function summaryFor(db, user, now = Date.now()) {
  const records = mine(db, user)
  const content = records.filter(record => record.type !== 'alerts')
  return {
    published: content.filter(record => record.live && record.stage !== 'archived').length,
    drafts: content.filter(record => record.stage === 'draft').length,
    review: records.filter(record => record.stage === 'in_review').length,
    recheck: content.filter(record => (recheckDue(record, now)?.days ?? 99) <= 14).length,
    late: can(user, 'reports') ? db.reports.filter(report => ['new', 'in_progress'].includes(report.status) && dueDays(report.dueAt, now) < 0).length : 0,
    problems: can(user, 'connections') ? db.connections.filter(source => ['failed', 'attention'].includes(source.status)).length : 0,
    recent: [...records].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5),
  }
}

export function healthFor(db, now = Date.now()) {
  const services = db.records.filter(record => record.type === 'services' && record.live && record.stage !== 'archived')
  const checked = services.filter(record => now - new Date(record.checkedAt || record.liveAt).getTime() < 182 * 86400000)
  const answered = db.reports.filter(report => report.replies.length || report.status === 'closed')
  const onTime = answered.filter(report => !report.replies.length || report.replies[0].at <= report.dueAt)
  const translatable = db.records.filter(record => TYPES[record.type].translatable && record.live && record.stage !== 'archived')
  const translated = translatable.filter(record => Object.values(record.live.i18n || {}).some(text => text.checked))
  return [
    { label: 'Services checked in 6 months', part: checked.length, whole: services.length },
    { label: 'Reports answered on time', part: onTime.length, whole: answered.length },
    { label: 'Pages with a translation', part: translated.length, whole: translatable.length },
  ]
}

export function search(db, user, query) {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  const matches = (...values) => values.some(value => String(value || '').toLowerCase().includes(needle))
  const results = []
  for (const record of mine(db, user)) {
    const { data } = record
    if (matches(data.title, data.summary, textOf(data.body), data.office, (data.tags || []).join(' '))) {
      results.push({ id: record.id, title: data.title, kind: TYPES[record.type].label, to: recordPath(record), record })
    }
  }
  if (can(user, 'reports')) {
    for (const report of db.reports) if (matches(report.id, report.title, report.town)) results.push({ id: report.id, title: `${report.id} ${report.title}`, kind: 'Reports', to: `/admin/reports/${report.id}` })
  }
  if (can(user, 'applications')) {
    for (const item of db.applications) if (matches(item.id, item.service, item.applicant)) results.push({ id: item.id, title: `${item.id} ${item.service}`, kind: 'Applications', to: `/admin/applications/${item.id}` })
  }
  if (can(user, 'users')) {
    for (const person of db.users) if (matches(person.name, person.email)) results.push({ id: person.id, title: person.name, kind: 'People', to: '/admin/users' })
  }
  return results
}
