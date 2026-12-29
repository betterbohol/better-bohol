// The content lifecycle, kept free of storage and React so it can be tested alone.
// A record holds a working copy (data) and, once published, a separate public copy (live).
// Editing changes only data, so visitors keep seeing live until it is approved and published.
import { slugify } from './contentTypes.js'
import { daysUntil } from './text.js'

const DAY = 86400000
const clone = value => structuredClone(value)
const time = value => (value ? new Date(value).getTime() : 0)

export function statusOf(record) {
  const changes = Boolean(record.live) && record.stage !== 'published' && record.stage !== 'archived'
  const note = changes ? 'The public still sees the published version' : ''
  const map = {
    draft: record.comments?.some(comment => comment.kind === 'return' && comment.open)
      ? { label: 'Changes asked', tone: 'problem' }
      : { label: changes ? 'Draft changes' : 'Draft', tone: 'neutral' },
    in_review: { label: record.type === 'alerts' ? 'Waiting for confirmation' : 'In review', tone: 'waiting' },
    approved: { label: 'Approved', tone: 'info' },
    scheduled: { label: 'Scheduled', tone: 'info' },
    published: { label: record.type === 'alerts' ? 'Live' : 'Published', tone: 'good' },
    archived: { label: 'Archived', tone: 'neutral' },
  }
  return { ...map[record.stage], note }
}

// What a visitor gets: null when hidden. listed is false for old pages reachable only by link.
export function publicView(record, now = Date.now()) {
  if (!record.live || time(record.liveAt) > now) return null
  if (record.stage === 'archived') {
    const { reason, replacementUrl } = record.archive
    if (reason === 'wrong') return null
    if (reason === 'replaced' && !replacementUrl) return null
    return { data: record.live, listed: false, note: reason === 'replaced' ? '' : 'This page is old and kept for reference.', redirect: replacementUrl || '' }
  }
  if (record.takeDownAt && time(record.takeDownAt) <= now) return null
  return { data: record.live, listed: true, note: '', redirect: '' }
}

export function addVersion(record, user, note, at) {
  record.versions.push({ n: record.versions.length + 1, at, by: user?.name || 'System', note, data: clone(record.data) })
}

const allWriters = record => [...new Set([...(record.pastWriters || []), ...record.contributors])]

// The whole text goes through review again, so everyone who ever wrote it counts as its writer.
export function reopenForReview(record) {
  record.stage = 'draft'
  record.publishAt = ''
  record.submittedBy = ''
  record.contributors = allWriters(record)
}

export function goLive(record, at) {
  record.live = clone(record.data)
  record.liveAt = at
  record.stage = 'published'
  record.everPublic = true
  record.publishAt = ''
  // The next draft starts with nobody in it, but we remember who wrote what is now public.
  record.pastWriters = allWriters(record)
  record.contributors = []
  record.submittedBy = ''
  if (record.type === 'services' || record.type === 'offices') record.checkedAt ||= at
}

export function archiveRecord(record, reason, by, at, replacementUrl = '') {
  record.stage = 'archived'
  record.archive = { reason, by, at, replacementUrl }
  record.publishAt = ''
  record.deleteRequest = null
}

// Applies anything that fell due: scheduled publishing, take-down times and automatic archiving.
export function applySchedules(records, now = Date.now()) {
  const changed = []
  const at = new Date(now).toISOString()
  for (const record of records) {
    if (record.stage === 'archived') continue
    if (record.stage === 'scheduled' && time(record.publishAt) <= now) {
      goLive(record, record.publishAt)
      changed.push([record, 'published on schedule'])
    }
    if (!record.live) continue
    const ended = (record.type === 'alerts' || record.type === 'events') && record.live.endsAt && time(record.live.endsAt) <= now
    const expired = record.takeDownAt && time(record.takeDownAt) <= now
    const stale = record.type === 'news' && record.stage === 'published' && now - time(record.liveAt) > 365 * DAY
    if (ended || expired || stale) {
      archiveRecord(record, ended ? 'ended' : 'finished', 'System', at)
      changed.push([record, 'archived automatically'])
    }
  }
  return changed
}

// Add calendar months in UTC, clamping to the last day of the target month.
function addMonths(source, months) {
  const due = new Date(source)
  const day = due.getUTCDate()
  due.setUTCDate(1)
  due.setUTCMonth(due.getUTCMonth() + months)
  const lastDay = new Date(Date.UTC(due.getUTCFullYear(), due.getUTCMonth() + 1, 0)).getUTCDate()
  due.setUTCDate(Math.min(day, lastDay))
  return due
}

// Services and offices are rechecked on a timetable.
export function recheckDue(record, now = Date.now()) {
  if (!record.live || record.stage === 'archived' || !['services', 'offices'].includes(record.type)) return null
  const months = record.type === 'offices' && record.live.hotline ? 3 : 6
  const due = addMonths(record.checkedAt || record.liveAt, months)
  return { due: due.toISOString(), days: daysUntil(due, now) }
}

// An address is taken by a working copy and by the public copy, which can still have an older one.
export function uniqueSlug(records, record) {
  const base = slugify(record.data.slug || record.data.title) || record.id
  const taken = new Set(records.filter(other => other.id !== record.id && other.type === record.type).flatMap(other => [other.data.slug, other.live?.slug]))
  let slug = base
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`
  return slug
}
