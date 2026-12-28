// Sample data only. Nothing here is a real announcement, office record, fee or contact.
// Phone numbers are zeros and links point to example.gov.ph on purpose.
import { emptyData, slugify } from './contentTypes.js'

// Raise this when the saved shape changes: browsers then start again from the sample data.
export const VERSION = 2
export const DEMO_PASSWORD = 'demo-only-2026'
export const DEMO_CODE = '123456'

const HOUR = 3600000
const DAY = 24 * HOUR

const picture = (sky, hill, sea) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="${sky}"/><circle cx="480" cy="90" r="42" fill="#ffc600"/><path d="M0 260 160 130 300 250 420 170 640 280V360H0Z" fill="${hill}"/><path d="M0 290q80-30 160 0t160 0 160 0 160 0V360H0Z" fill="${sea}"/><text x="24" y="40" font-family="sans-serif" font-size="22" fill="#0b2a66">Sample picture</text></svg>`,
)}`

export function createSeed(now) {
  const at = (days, hours = 0) => new Date(now + days * DAY + hours * HOUR).toISOString()
  const day = days => at(days).slice(0, 10)

  const person = (id, name, role, office, extra = {}) => ({
    id, name, role, office, email: `${id}@demo.betterbohol.test`, duties: [], custom: {}, status: 'active',
    twoStep: true, lastActiveAt: at(-1), pending: null, ...extra,
  })
  const users = [
    person('sofia', 'Sofia Demo', 'superadmin', 'all', { lastActiveAt: at(0, -1) }),
    person('rico', 'Rico Demo', 'superadmin', 'all', { lastActiveAt: at(-3) }),
    person('maria', 'Maria Demo', 'editor', 'all'),
    person('joel', 'Joel Demo', 'editor', 'all', { lastActiveAt: at(-2) }),
    person('carlo', 'Carlo Demo', 'reviewer', 'all'),
    person('ana', 'Ana Demo', 'author', 'Education'),
    person('nina', 'Nina Demo', 'viewer', 'all', { lastActiveAt: at(-12) }),
    person('admin', 'Dina Demo', 'admin', 'all'),
    person('liza', 'Liza Demo', 'viewer', 'all', { duties: ['caseworker'] }),
    person('dan', 'Dan Demo', 'viewer', 'all', { duties: ['datamanager'] }),
    person('paolo', 'Paolo Demo', 'author', 'Provincial information', { duties: ['portalmanager'] }),
    person('ben', 'Ben Demo', 'author', 'Health', { lastActiveAt: at(-140), twoStep: false }),
    person('tess', 'Tess Demo', 'author', 'Tourism', { status: 'invited', lastActiveAt: '', twoStep: false }),
  ]
  const name = id => users.find(user => user.id === id).name

  const media = [
    ['m-school', 'Students at a counter', 'Sample drawing of hills and sea, standing in for a school photo', '#cfe0ff', '#2f6b4f', '#003399', 'none-needed'],
    ['m-road', 'Road repair', 'Sample drawing standing in for a road repair photo', '#e6ecfa', '#7a6a45', '#535d73', 'none-needed'],
    ['m-festival', 'Town festival', 'Sample drawing standing in for a festival photo', '#fff1cc', '#8a4b2d', '#0b2a66', 'given'],
    ['m-health', 'Health center', 'Sample drawing standing in for a health center photo', '#e6f4ea', '#1b6e3c', '#0b5a75', 'given'],
    ['m-farm', 'Rice field', 'Sample drawing standing in for a farm photo', '#d9ecff', '#4f7a28', '#2a6f97', 'none-needed'],
    ['m-market', 'Market day', '', '#f3f6fc', '#9a5b13', '#335c81', 'missing'],
  ].map(([id, title, alt, sky, hill, sea, consent], index) => ({
    id, title, alt, caption: '', credit: 'Sample artwork', consent, tags: ['sample'], src: picture(sky, hill, sea),
    fileName: `${slugify(title)}.svg`, uploadedAt: at(-30 + index), uploadedBy: 'Maria Demo', archived: false,
  }))

  let counter = 0
  const record = (type, stage, data, options = {}) => {
    const id = `${type}-${++counter}`
    const { age = 5, owner = 'maria', office = data.office || 'Provincial information' } = options
    const full = { ...emptyData(type), office, ...data, slug: slugify(data.title) }
    const live = ['published', 'archived'].includes(stage) || options.live
    const submitted = stage === 'in_review'
    return {
      id, type, office, ownerId: owner, stage, data: full,
      live: live ? structuredClone(options.liveData ? { ...full, ...options.liveData } : full) : null,
      liveAt: live ? at(-age) : '', publishAt: '', takeDownAt: '', everPublic: Boolean(live), revision: 1,
      versions: [{ n: 1, at: at(-age - 1), by: name(owner), note: 'First draft', data: structuredClone(full) }],
      comments: [], contributors: ['published', 'archived'].includes(stage) ? [] : [owner], pastWriters: live ? [owner] : [],
      submittedBy: submitted ? owner : '', submittedAt: submitted ? at(0, -options.waiting || -3) : '',
      archive: null, deleteRequest: null,
      checkedAt: live && ['services', 'offices'].includes(type) ? at(-(options.checked ?? age)) : '',
      createdAt: at(-age - 1), updatedAt: at(-(options.updated ?? Math.min(age, 2))),
    }
  }

  const para = (...lines) => lines.map(line => `<p>${line}</p>`).join('')
  const article = (title, summary, office, extra = {}) => ({
    title, summary, office, category: 'News', sourceUrl: 'https://example.gov.ph/sample-source', tags: ['sample'],
    body: `<h2>What is this about?</h2>${para(summary, 'This is sample text to show how an article looks. It is not an official announcement.')}<h2>What to do next</h2><ul><li><p>Read the source.</p></li><li><p>Visit the office during office hours.</p></li></ul>`,
    ...extra,
  })

  const news = [
    record('news', 'in_review', article('Scholarship applications open', 'Students can apply until January 31. Bring your report card and proof of residence.', 'Education', { image: 'm-school', category: 'Announcement', tags: ['scholarships'] }), {
      owner: 'ana', age: 9, updated: 0, live: true,
      liveData: { summary: 'Students can apply until January 15. Bring your report card.' },
    }),
    record('news', 'in_review', article('Rice seed distribution schedule', 'Farmers can collect sample seed packs by barangay next week.', 'Agriculture', { image: 'm-farm' }), { owner: 'joel', age: 2 }),
    record('news', 'in_review', article('Free vaccination day', 'The health center offers a sample vaccination day for children under five.', 'Health', { image: 'm-health' }), { owner: 'ben', age: 1 }),
    record('news', 'draft', article('Road works on the north coast', 'Expect one-lane traffic while sample repairs go on.', 'Engineering', { image: 'm-road' }), { owner: 'maria', age: 1 }),
    record('news', 'draft', article('Reading program for grade school', 'A sample after-class reading program is being planned.', 'Education', { sourceUrl: '' }), { owner: 'ana', age: 3 }),
    record('news', 'approved', article('Tourism office opens weekend desk', 'Visitors can ask questions on Saturdays at the sample help desk.', 'Tourism'), { owner: 'joel', age: 2 }),
    record('news', 'published', article('New online list of office hours', 'You can now check sample office hours before you travel.', 'Provincial information'), { age: 3 }),
    record('news', 'published', article('Water interruption in two barangays', 'A sample repair will stop water for one morning.', 'Engineering', { category: 'Public advisory', image: 'm-road' }), { age: 6 }),
    record('news', 'published', article('Market day moves to Saturday', 'The sample public market moves its weekly fair.', 'Treasury'), { age: 11 }),
    record('news', 'published', article('Blood donation drive', 'Volunteers are welcome at the sample drive.', 'Health', { image: 'm-health', category: 'Announcement' }), { age: 18 }),
    record('news', 'published', article('Youth sports registration', 'Teams can sign up for the sample league.', 'Education'), { age: 25 }),
    record('news', 'published', article('Fisherfolk safety seminar', 'A sample half-day seminar on safety at sea.', 'Agriculture'), { age: 40 }),
    record('news', 'archived', article('Road closed in October', 'A sample road closure that has since ended.', 'Engineering'), { age: 80 }),
  ]
  news.at(-1).archive = { reason: 'finished', by: 'Maria Demo', at: at(-27), replacementUrl: '' }

  const service = (title, summary, office, category, extra = {}) => ({
    title, summary, office, category, transaction: 'Simple', processingDays: '3', fee: 'Sample fee: ₱100',
    requirements: ['One valid ID', 'Filled-in request form'], steps: ['Get a number at the front desk', 'Submit your papers', 'Pay the fee and claim your copy'],
    sourceUrl: 'https://example.gov.ph/sample-charter', charterPage: 'Sample section 2', tags: ['sample'], ...extra,
  })
  const services = [
    record('services', 'published', service('Business permit, new', 'Register a new business before you open.', 'Treasury', 'Business', { transaction: 'Complex', processingDays: '7' }), { age: 200, checked: 190 }),
    record('services', 'published', service('Copy of a birth certificate', 'Ask for a certified copy from the civil registry.', 'Civil registry', 'Civil registry'), { age: 170, checked: 178 }),
    record('services', 'published', service('Health certificate', 'For food handlers and workers who need one for a job.', 'Health', 'Health'), { age: 60 }),
    record('services', 'published', service('Senior citizen ID', 'Apply for an ID that gives senior discounts.', 'Provincial information', 'Social welfare', { fee: 'Free' }), { age: 90 }),
    record('services', 'published', service('Farmer registry sign-up', 'Join the registry to be reached by farm programs.', 'Agriculture', 'Agriculture', { fee: 'Free' }), { age: 30 }),
    record('services', 'draft', service('Medical assistance request', 'Ask for help with hospital bills.', 'Health', 'Social welfare', { sourceUrl: '', charterPage: '' }), { owner: 'ben', age: 4 }),
    record('services', 'in_review', service('Scholarship application', 'Apply for the sample provincial scholarship.', 'Education', 'Education', { fee: 'Free', transaction: 'Complex', processingDays: '5' }), { owner: 'ana', age: 2 }),
    record('services', 'archived', service('Business permit, 2025 steps', 'The older steps, replaced by the new ones.', 'Treasury', 'Business'), { age: 300 }),
  ]
  services.at(-1).archive = { reason: 'replaced', by: 'Maria Demo', at: at(-44), replacementUrl: `/services/${services[0].data.slug}` }

  const office = (title, summary, officeName, extra = {}) => ({
    title, summary, office: officeName, category: 'Department', responsibilities: ['Answer public questions', 'Keep records up to date'],
    head: 'Sample head of office', personnel: ['Sample Person, Office head', 'Sample Staff, Front desk'], address: 'Sample building, Tagbilaran City',
    phone: '(000) 000-0000', hours: 'Monday to Friday, 8:00 to 5:00', sourceUrl: 'https://example.gov.ph/sample-office', parent: 'Provincial information', ...extra,
  })
  const offices = [
    record('offices', 'published', office('Provincial information office', 'Shares news and answers questions from the public.', 'Provincial information', { parent: '' }), { age: 50 }),
    record('offices', 'published', office('Education office', 'Runs scholarships and school support programs.', 'Education'), { age: 70 }),
    record('offices', 'published', office('Engineering office', 'Looks after roads, bridges and public buildings.', 'Engineering'), { age: 100 }),
    record('offices', 'published', office('Health office', 'Runs health programs and certificates.', 'Health', { hotline: '(000) 000-0911' }), { age: 95, checked: 95 }),
    record('offices', 'published', office('Disaster risk office', 'Prepares for and answers to emergencies.', 'Disaster office', { hotline: '(000) 000-0000', category: 'Hotline desk' }), { age: 20 }),
    record('offices', 'published', office('Treasury office', 'Collects fees and issues permits.', 'Treasury'), { age: 180, checked: 180 }),
    record('offices', 'draft', office('Tourism help desk', 'Helps visitors plan and stay safe.', 'Tourism', { phone: '', sourceUrl: '' }), { age: 3 }),
  ]

  const event = (title, summary, officeName, category, start, extra = {}) => ({
    title, summary, office: officeName, category, startsAt: at(start), endsAt: at(start, 6), venue: 'Sample plaza',
    town: 'Tagbilaran City', organizer: officeName, sourceUrl: 'https://example.gov.ph/sample-event', body: para(summary), ...extra,
  })
  const events = [
    record('events', 'published', event('Town hall on the budget', 'A sample open meeting about next year’s budget.', 'Provincial information', 'Government', 6), { age: 4 }),
    record('events', 'published', event('Coastal clean-up', 'Bring gloves and water.', 'Tourism', 'Community', 12, { town: 'Panglao' }), { age: 6 }),
    record('events', 'published', event('Heritage festival', 'A sample festival with food stalls and music.', 'Tourism', 'Festival', 24, { town: 'Loboc', image: 'm-festival' }), { age: 10 }),
    record('events', 'published', event('Job fair', 'Employers meet applicants. Bring a résumé.', 'Education', 'Community', 33, { town: 'Ubay' }), { age: 2 }),
    record('events', 'draft', event('Farmers’ forum', 'A sample forum on planting schedules.', 'Agriculture', 'Government', 40, { venue: '' }), { age: 1 }),
    record('events', 'in_review', event('Blood pressure screening', 'Free sample screening for adults.', 'Health', 'Community', 15), { owner: 'ben', age: 1 }),
  ]

  const paper = (title, summary, category, officeName, issued) => ({
    title, summary, office: officeName, category, fileName: `${slugify(title)}.pdf`, referenceNo: `SAMPLE-${1000 + counter}`,
    issuedOn: day(-issued), sourceUrl: 'https://example.gov.ph/sample-document', tags: ['sample'],
  })
  const documents = [
    record('documents', 'published', paper('Sample annual budget', 'A sample budget file to show how documents are listed.', 'Budget', 'Treasury', 60), { age: 55 }),
    record('documents', 'published', paper('Sample invitation to bid, road works', 'A sample procurement notice.', 'Bids and awards', 'Engineering', 20), { age: 18 }),
    record('documents', 'published', paper('Sample accomplishment report', 'A sample quarterly report.', 'Accomplishment report', 'Provincial information', 33), { age: 30 }),
    record('documents', 'published', paper('Sample scholarship form', 'A sample form to print and fill in.', 'Form', 'Education', 45), { age: 44 }),
    record('documents', 'published', paper('Sample ordinance on market hours', 'A sample ordinance.', 'Ordinance', 'Treasury', 120), { age: 110 }),
    record('documents', 'draft', paper('Sample procurement plan', 'A draft plan waiting for its source.', 'Procurement', 'Engineering', 3), { age: 2 }),
    record('documents', 'archived', paper('Old hotline list', 'A sample list with wrong numbers.', 'Public disclosure', 'Disaster office', 200), { age: 190 }),
  ]
  documents.at(-1).archive = { reason: 'wrong', by: 'Joel Demo', at: at(-87), replacementUrl: '' }

  const alert = (title, summary, extra) => ({
    title, summary, office: 'Disaster office', level: 'Watch: get ready', kind: 'Typhoon', area: 'Whole province',
    sourceUrl: 'https://example.gov.ph/sample-bulletin', endsAt: at(1), ...extra,
  })
  const alerts = [
    record('alerts', 'in_review', alert('Sample typhoon warning for Bohol', 'Stay indoors. Move away from the coast. Follow your local disaster office.', { level: 'Warning: act now' }), { owner: 'joel', age: 0, waiting: 1 }),
    record('alerts', 'published', alert('Sample advisory: heavy rain this week', 'Avoid crossing flooded roads. Keep a charged phone.', { level: 'Advisory: stay informed', kind: 'Flood', endsAt: at(3) }), { age: 1 }),
    record('alerts', 'archived', alert('Sample typhoon warning, November', 'This sample warning has ended.', { endsAt: at(-52) }), { age: 55 }),
  ]
  alerts.at(-1).archive = { reason: 'ended', by: 'System', at: at(-52), replacementUrl: '' }

  const report = (n, title, category, office, town, status, received, extra = {}) => ({
    id: `R-${1036 + n}`, title, category, office, town, status, receivedAt: at(-received), dueAt: at(5 - received),
    details: `${title}. This is a sample report written to show the workflow.`, assignee: '', sentToOffice: '', replies: [], notes: [],
    contact: { name: `Sample resident ${n}`, phone: '(000) 000-0000' }, duplicateOf: '', ...extra,
  })
  const reports = [
    report(6, 'Broken streetlight', 'Roads and lights', 'Engineering', 'Tagbilaran City', 'in_progress', 6, { assignee: 'liza' }),
    report(5, 'Uncollected garbage near the market', 'Sanitation', 'Health', 'Ubay', 'new', 4),
    report(4, 'Pothole on the coastal road', 'Roads and lights', 'Engineering', 'Loon', 'new', 2),
    report(3, 'Water leak beside the school', 'Water', 'Engineering', 'Jagna', 'new', 1),
    report(2, 'Stray dogs near the plaza', 'Safety', 'Health', 'Carmen', 'answered', 9, { assignee: 'liza', sentToOffice: 'Health', replies: [{ at: at(-6), by: 'Liza Demo', text: 'Thank you. We sent your report to the Health office.' }] }),
    report(1, 'Blocked drainage', 'Sanitation', 'Engineering', 'Talibon', 'closed', 20, { assignee: 'liza', sentToOffice: 'Engineering' }),
    report(7, 'Streetlight out near the chapel', 'Roads and lights', 'Engineering', 'Tagbilaran City', 'new', 0),
  ]

  const application = (n, service, status, received, extra = {}) => ({
    id: `BB-${now && new Date(now).getFullYear()}-${String(100 + n)}`, service, applicant: `Sample applicant ${n}`, office: 'Treasury',
    status, submittedAt: at(-received), legalDays: 7, missing: [], notes: [], ...extra,
  })
  const applications = [
    application(1, 'Business permit, new', 'received', 1),
    application(2, 'Business permit, new', 'in_process', 5),
    application(3, 'Health certificate', 'missing_papers', 3, { office: 'Health', legalDays: 3, missing: ['Laboratory result'] }),
    application(4, 'Senior citizen ID', 'ready', 8, { office: 'Provincial information', legalDays: 3 }),
    application(5, 'Copy of a birth certificate', 'in_process', 9, { office: 'Civil registry', legalDays: 3 }),
    application(6, 'Business permit, new', 'declined', 14, { notes: ['Sample reason: the business name is already registered.'] }),
  ]

  const connection = (id, label, purpose, status, last, extra = {}) => ({
    id, name: label, purpose, url: 'https://example.gov.ph/sample-feed', enabled: status !== 'off', status, lastRunAt: at(0, -last),
    lastGoodAt: status === 'failed' ? at(-3) : at(0, -last), records: 0, message: '', ...extra,
  })
  const connections = [
    connection('weather', 'Open-Meteo weather', 'Weather in the header', 'ok', 1, { records: 1 }),
    connection('budget', 'BetterGov budget data', 'National budget lines for Bohol', 'attention', 20, { records: 214, message: '2 places need a person to match them.' }),
    connection('flood', 'FloodLens projects', 'Flood control and road projects', 'failed', 6, { records: 57, message: 'The source did not answer. The copy from 3 days ago is still shown.' }),
    connection('psgc', 'Place codes (PSGC)', 'Town and barangay names', 'ok', 48, { records: 48 }),
    connection('lgu', 'BetterLGU directory', 'Links to town portals', 'off', 700),
  ]
  const matches = [
    { id: 'match-1', sourceId: 'budget', text: 'Sample flood wall, “Carmen”', options: ['Carmen', 'President Carlos P. Garcia'], resolved: '' },
    { id: 'match-2', sourceId: 'budget', text: 'Sample road repair, “San Isidro”', options: ['San Isidro', 'San Miguel'], resolved: '' },
  ]

  const portal = (id, town, kind, status, extra = {}) => ({
    id, town, subdomain: slugify(town), kind, status, contact: 'Sample contact', contactChecked: status === 'live', saysWhoRuns: status === 'live',
    reviewOn: day(status === 'live' ? 120 : 14), requestedAt: at(-10), ...extra,
  })
  const portals = [
    portal('p-1', 'Panglao', 'community', 'requested'),
    portal('p-2', 'Jagna', 'community', 'live'),
    portal('p-3', 'Ubay', 'official', 'live'),
    portal('p-4', 'Loboc', 'community', 'paused', { contactChecked: true, saysWhoRuns: true }),
  ]

  const settings = {
    homepage: {
      overview: 'News, services and information for Bohol.',
      featured: [news[6].id, services[0].id],
      links: ['Province of Bohol | https://bohol.gov.ph', 'Open Data Philippines | https://data.gov.ph'],
    },
    modules: { news: true, services: true, offices: true, events: true, documents: true, alerts: true, reports: true, applications: false },
    retention: { reports: '1 year after closing', staff: '1 year after leaving' },
  }

  const entry = (n, userId, action, target, days, hours = 0) => ({ id: `log-${n}`, at: at(days, hours), userId, userName: userId ? name(userId) : 'System', action, target, detail: '' })
  const activity = [
    entry(1, 'ana', 'sent for review', 'Scholarship applications open', 0, -3),
    entry(2, 'joel', 'prepared an alert', 'Sample typhoon warning for Bohol', 0, -1),
    entry(3, 'liza', 'opened contact details', 'R-1042', -1),
    entry(4, 'maria', 'published', 'New online list of office hours', -3),
    entry(5, 'carlo', 'approved', 'Tourism office opens weekend desk', -2),
    entry(6, '', 'connection failed', 'FloodLens projects', 0, -6),
    entry(7, 'maria', 'archived', 'Road closed in October', -27),
    entry(8, 'admin', 'invited a person', 'Tess Demo', -4),
  ].sort((a, b) => b.at.localeCompare(a.at))

  // Sample figures, shown with their base so nobody mistakes them for measurements.
  const searches = [
    { term: 'fishing permit', count: 14 },
    { term: 'tricycle franchise', count: 9 },
    { term: 'marriage license', count: 7 },
  ]

  return {
    version: VERSION, users, media, records: [...news, ...services, ...offices, ...events, ...documents, ...alerts],
    reports, applications, connections, matches, portals, settings, activity, searches, feedback: { yes: 41, no: 17 },
  }
}
