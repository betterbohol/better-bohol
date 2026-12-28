// Run with: npm test
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { configure, getDb, memoryStorage } from '../core/db.js'
import { DEMO_CODE, DEMO_PASSWORD } from '../core/seed.js'
import { publicView } from '../core/workflow.js'
import { currentUser, signIn, signOut, verifyCode, viewAs } from '../core/services/authService.js'
import * as content from '../core/services/contentService.js'
import * as requests from '../core/services/requestService.js'
import * as site from '../core/services/siteService.js'
import { can } from '../core/permissions.js'
import { healthFor, summaryFor, tasksFor } from '../core/selectors.js'
import { TYPES } from '../core/contentTypes.js'

let storage
let clock
beforeEach(async () => {
  storage = memoryStorage()
  clock = Date.parse('2026-12-28T02:00:00Z')
  configure({ storage, latency: 0, now: () => clock, offline: false })
  await signOut()
})

const login = async name => {
  const { challenge } = await signIn(`${name}@demo.betterbohol.test`, DEMO_PASSWORD)
  return verifyCode(challenge, DEMO_CODE, true)
}

const sample = {
  news: { title: 'Test article', summary: 'Short.', body: '<p>Body</p>', sourceUrl: 'https://example.gov.ph/a', office: 'Education', category: 'News' },
  services: { title: 'Test service', summary: 'Short.', requirements: ['ID'], steps: ['Go'], transaction: 'Simple', processingDays: '2', fee: 'Free', sourceUrl: 'https://example.gov.ph/a', office: 'Education', category: 'Education' },
  offices: { title: 'Test office', summary: 'Short.', responsibilities: ['Help'], address: 'Here', phone: '(000) 000-0000', hours: '8 to 5', sourceUrl: 'https://example.gov.ph/a', office: 'Education', category: 'Department' },
  events: { title: 'Test event', summary: 'Short.', startsAt: '2027-02-01T08:00', endsAt: '2027-02-01T12:00', venue: 'Plaza', town: 'Loon', sourceUrl: 'https://example.gov.ph/a', office: 'Education', category: 'Community' },
  documents: { title: 'Test document', summary: 'Short.', fileName: 'a.pdf', issuedOn: '2026-12-01', sourceUrl: 'https://example.gov.ph/a', office: 'Education', category: 'Form' },
}

const stored = id => getDb().records.find(record => record.id === id)

test('wrong password, paused account and lockout are refused', async () => {
  await assert.rejects(signIn('maria@demo.betterbohol.test', 'nope'), { code: 'invalid' })
  for (let i = 0; i < 4; i++) await assert.rejects(signIn('maria@demo.betterbohol.test', 'nope'))
  await assert.rejects(signIn('maria@demo.betterbohol.test', DEMO_PASSWORD), { code: 'locked' })
  clock += 31000
  await login('maria')
  assert.equal(currentUser().id, 'maria')
  await signOut()
  assert.equal(currentUser(), null)
  assert.throws(() => content.list('news'), { code: 'signed-out' })
})

for (const [type, data] of Object.entries(sample)) {
  test(`${TYPES[type].label}: full life of a record`, async () => {
    await login('ana')
    const created = await content.create(type, data)
    assert.equal(created.stage, 'draft')
    assert.equal(publicView(stored(created.id), clock), null)
    await content.save(created.id, { title: `${data.title} edited` }, { revision: 1 })
    await assert.rejects(content.save(created.id, { title: 'stale' }, { revision: 1 }), { code: 'conflict' })

    // A refresh reads the saved copy back.
    configure({ storage, latency: 0, now: () => clock })
    assert.equal(stored(created.id).data.title, `${data.title} edited`)

    await content.submit(created.id)
    await assert.rejects(content.approve(created.id), { code: 'forbidden' })
    await viewAs('carlo')
    await content.approve(created.id)
    await assert.rejects(content.publish(created.id), { code: 'forbidden' })
    await viewAs('maria')
    await content.publish(created.id)
    assert.equal(publicView(stored(created.id), clock).data.title, `${data.title} edited`)

    await content.save(created.id, { title: 'Unpublished change' })
    assert.equal(publicView(stored(created.id), clock).data.title, `${data.title} edited`)

    await content.archive(created.id, { reason: 'finished' })
    assert.equal(publicView(stored(created.id), clock).listed, false)
    await content.restore(created.id)
    assert.equal(stored(created.id).stage, 'draft')
    assert.equal(publicView(stored(created.id), clock), null)

    // It was public once, so deleting it for good needs two Super Admins.
    await assert.rejects(content.remove(created.id), { code: 'forbidden' })
    await viewAs('sofia')
    await content.requestDelete(created.id)
    await assert.rejects(content.confirmDelete(created.id), { code: 'forbidden' })
    await viewAs('rico')
    await content.confirmDelete(created.id)
    assert.equal(stored(created.id), undefined)

    const spare = await content.create(type, data)
    await content.remove(spare.id)
    assert.equal(stored(spare.id), undefined)
  })
}

test('a service without a source cannot be sent, and the reason names the field', async () => {
  await login('maria')
  const created = await content.create('services', { ...sample.services, sourceUrl: '' })
  await assert.rejects(content.submit(created.id), error => Boolean(error.fields.sourceUrl))
})

test('nobody approves what they edited, and sending back needs a comment', async () => {
  await login('joel')
  const item = getDb().records.find(record => record.data.title === 'Scholarship applications open')
  await content.save(item.id, { summary: 'Joel fixed this.' })
  await content.submit(item.id)
  await assert.rejects(content.approve(item.id), { code: 'forbidden' })
  await viewAs('carlo')
  await assert.rejects(content.requestChanges(item.id, ' '), { code: 'invalid' })
  await content.requestChanges(item.id, 'Add the deadline.')
  assert.equal(stored(item.id).stage, 'draft')
})

test('scheduled publishing and take-down happen on time', async () => {
  await login('maria')
  const item = getDb().records.find(record => record.stage === 'approved')
  await content.publish(item.id, { publishAt: new Date(clock + 3600000).toISOString(), takeDownAt: new Date(clock + 7200000).toISOString() })
  assert.equal(publicView(stored(item.id), clock), null)
  const { runSchedules } = await import('../core/db.js')
  clock += 3600001
  runSchedules()
  assert.equal(stored(item.id).stage, 'published')
  clock += 3600000
  runSchedules()
  assert.equal(stored(item.id).stage, 'archived')
})

test('an alert needs a second person', async () => {
  await login('maria')
  const created = await content.create('alerts', { title: 'Test alert', summary: 'Stay in.', level: 'Watch: get ready', kind: 'Flood', area: 'Loon', sourceUrl: 'https://example.gov.ph/a', endsAt: new Date(clock + 86400000).toISOString(), office: 'Disaster office' })
  await content.submit(created.id)
  await assert.rejects(content.confirmAlert(created.id), { code: 'forbidden' })
  await viewAs('joel')
  await content.confirmAlert(created.id)
  assert.equal(stored(created.id).stage, 'published')
  await content.endAlert(created.id)
  assert.equal(stored(created.id).archive.reason, 'ended')
})

test('offline saves nothing', async () => {
  await login('maria')
  const before = getDb().records.length
  configure({ storage, latency: 0, now: () => clock, offline: true })
  await assert.rejects(content.create('news', sample.news), { code: 'offline' })
  configure({ offline: false })
  assert.equal(getDb().records.length, before)
})

test('custom permissions add and remove abilities, within limits', async () => {
  await login('admin')
  await site.setAccess('nina', { role: 'viewer', office: 'all', duties: [], custom: { 'content.create': true, 'content.edit': true } })
  await assert.rejects(site.setAccess('nina', { role: 'viewer', office: 'all', custom: { settings: true } }), { code: 'forbidden' })
  await assert.rejects(site.setAccess('admin', { role: 'superadmin' }), { code: 'forbidden' })
  await assert.rejects(site.setAccess('nina', { role: 'admin' }), { code: 'forbidden' })
  await viewAs('nina')
  await content.create('news', sample.news)
  await viewAs('sofia')
  await site.setAccess('maria', { role: 'editor', office: 'all', custom: { 'content.publish': false } })
  assert.equal(can(getDb().users.find(user => user.id === 'maria'), 'content.publish'), false)
  await site.setAccess('carlo', { role: 'admin', office: 'all' })
  assert.equal(getDb().users.find(user => user.id === 'carlo').role, 'reviewer')
  await assert.rejects(site.confirmAccess('carlo', true), { code: 'forbidden' })
  await viewAs('rico')
  await site.confirmAccess('carlo', true)
  assert.equal(getDb().users.find(user => user.id === 'carlo').role, 'admin')
})

test('reports: contact stays hidden until asked, and opening it is logged', async () => {
  await login('liza')
  const [first] = await requests.listReports()
  assert.equal(first.contact, undefined)
  await requests.showContact(first.id)
  assert.equal(getDb().activity[0].action, 'opened contact details')
  await requests.sendToOffice(first.id)
  await requests.reply(first.id, 'We looked at it.')
  assert.equal(getDb().reports.find(report => report.id === first.id).status, 'answered')
})

test('home numbers match the tasks and records', async () => {
  const user = await login('maria')
  const db = getDb()
  assert.equal(summaryFor(db, user, clock).review, db.records.filter(record => record.stage === 'in_review').length)
  assert.ok(tasksFor(db, user, clock).every(task => task.to.startsWith('/admin/')))
  assert.ok(healthFor(db, clock).every(row => row.part <= row.whole))
})
