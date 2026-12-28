// Reports and applications from the public. Each function is one future API call.
import { log, newId, now, nowIso, read, ServiceError, write } from '../db.js'
import { requireUser } from './authService.js'

export const REPORT_STATUSES = { new: 'New', in_progress: 'In progress', answered: 'Answered', closed: 'Closed' }
export const APPLICATION_STATUSES = { received: 'Received', missing_papers: 'Missing papers', in_process: 'In process', ready: 'Ready to claim', declined: 'Declined' }
export const REPORT_CATEGORIES = ['Roads and lights', 'Sanitation', 'Water', 'Safety', 'Other']

const invalid = (field, message) => new ServiceError(message, 'invalid', { [field]: message })

const find = (list, id) => {
  const item = list.find(entry => entry.id === id)
  if (!item) throw new ServiceError('This item no longer exists.', 'missing')
  return item
}

const changeReport = (id, action, work) => write(db => {
  const user = requireUser('reports')
  const report = find(db.reports, id)
  const detail = work(report, db, user)
  log(db, user, action, id, detail || '')
  return report
})

export const listReports = () => {
  requireUser('reports')
  return read(db => db.reports.map(({ contact, ...rest }) => rest))
}

// Contact details stay out of every answer except showContact, which is logged.
export const getReport = id => {
  requireUser('reports')
  return read(db => {
    const found = db.reports.find(item => item.id === id)
    if (!found) return null
    const { contact, ...rest } = found
    return { ...rest, hasContact: Boolean(contact) }
  })
}

export const createReport = input => write(db => {
  const user = requireUser('reports')
  if (!input.title?.trim()) throw invalid('title', 'Say what the problem is.')
  if (!input.details?.trim()) throw invalid('details', 'Add where it is and what you saw.')
  const number = Math.max(1000, ...db.reports.map(item => Number(item.id.slice(2)))) + 1
  const report = {
    id: `R-${number}`, title: input.title.trim(), details: input.details.trim(), category: input.category || 'Other',
    office: input.office || 'Provincial information', town: input.town || 'Tagbilaran City', status: 'new',
    receivedAt: nowIso(), dueAt: new Date(now() + 5 * 86400000).toISOString(), assignee: '', sentToOffice: '', replies: [], notes: [],
    contact: input.phone ? { name: input.name || 'Not given', phone: input.phone } : null, duplicateOf: '',
  }
  db.reports.unshift(report)
  log(db, user, 'recorded a report', report.id)
  return report
})

export const updateReport = (id, changes) => changeReport(id, 'updated a report', report => {
  for (const key of ['status', 'category', 'office', 'assignee', 'duplicateOf']) if (key in changes) report[key] = changes[key]
  return Object.keys(changes).join(', ')
})

export const sendToOffice = id => changeReport(id, 'sent a report to an office', report => {
  report.sentToOffice = report.office
  if (report.status === 'new') report.status = 'in_progress'
  return report.office
})

export const reply = (id, text) => changeReport(id, 'posted a public reply', (report, db, user) => {
  if (!text.trim()) throw invalid('reply', 'Write the reply first.')
  report.replies.push({ at: nowIso(), by: user.name, text: text.trim() })
  report.status = 'answered'
})

export const addNote = (id, text) => changeReport(id, 'added a private note', (report, db, user) => {
  if (!text.trim()) throw invalid('note', 'Write the note first.')
  report.notes.push({ id: newId('n'), at: nowIso(), by: user.name, text: text.trim() })
})

export const showContact = id => write(db => {
  const user = requireUser('reports')
  const report = find(db.reports, id)
  log(db, user, 'opened contact details', id)
  return report.contact
})

export const removeReport = (id, reason) => write(db => {
  const user = requireUser('reports')
  if (!reason?.trim()) throw invalid('reason', 'Say why it is being deleted.')
  find(db.reports, id)
  db.reports = db.reports.filter(item => item.id !== id)
  log(db, user, 'deleted a report', id, reason.trim())
  return id
})

export const listApplications = () => {
  requireUser('applications')
  return read(db => db.applications)
}

export const getApplication = id => {
  requireUser('applications')
  return read(db => db.applications.find(item => item.id === id) || null)
}

export const createApplication = input => write(db => {
  const user = requireUser('applications')
  if (!input.applicant?.trim()) throw invalid('applicant', 'Add the applicant’s name.')
  if (!input.service) throw invalid('service', 'Choose a service.')
  const number = Math.max(100, ...db.applications.map(item => Number(item.id.split('-').pop()))) + 1
  const application = {
    id: `BB-${new Date(now()).getFullYear()}-${number}`, service: input.service, applicant: input.applicant.trim(),
    office: input.office || 'Provincial information', status: 'received', submittedAt: nowIso(),
    legalDays: Number(input.legalDays) || 3, missing: [], notes: [],
  }
  db.applications.unshift(application)
  log(db, user, 'recorded an application', application.id)
  return application
})

export const setApplication = (id, status, note = '') => write(db => {
  const user = requireUser('applications')
  const application = find(db.applications, id)
  if (status === 'missing_papers' && !note.trim()) throw invalid('note', 'List the missing papers, one per line.')
  if (status === 'declined' && !note.trim()) throw invalid('note', 'Say why it is declined.')
  application.status = status
  application.missing = status === 'missing_papers' ? note.split('\n').map(line => line.trim()).filter(Boolean) : []
  if (note.trim() && status !== 'missing_papers') application.notes.push(note.trim())
  log(db, user, `marked an application ${APPLICATION_STATUSES[status].toLowerCase()}`, id)
  return application
})

export const removeApplication = (id, reason) => write(db => {
  const user = requireUser('applications')
  if (!reason?.trim()) throw invalid('reason', 'Say why it is being deleted.')
  find(db.applications, id)
  db.applications = db.applications.filter(item => item.id !== id)
  log(db, user, 'deleted an application', id, reason.trim())
  return id
})
