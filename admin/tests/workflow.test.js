// Run with: npm test
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { configure, getDb, memoryStorage } from '../core/db.js'
import { DEMO_CODE, DEMO_PASSWORD } from '../core/seed.js'
import { publicView, recheckDue } from '../core/workflow.js'
import { currentUser, signIn, signOut, updateProfile, verifyCode, viewAs } from '../core/services/authService.js'
import * as content from '../core/services/contentService.js'
import * as requests from '../core/services/requestService.js'
import * as site from '../core/services/siteService.js'
import { can } from '../core/permissions.js'
import { changedFields } from '../core/changes.js'
import { diffWords, fromInput, toInput } from '../core/text.js'
import { dueDays, dueLabel, healthFor, summaryFor, tasksFor } from '../core/selectors.js'
import { TYPES, validate } from '../core/contentTypes.js'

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

test('people who work in one office only write for that office', async () => {
  await login('ana')
  await assert.rejects(content.create('news', { ...sample.news, office: 'Health' }), { code: 'forbidden', message: /only add items for Education/ })
  const created = await content.create('news', sample.news)
  await assert.rejects(content.save(created.id, { office: 'Health' }), { code: 'forbidden' })
  await viewAs('maria')
  await content.save(created.id, { office: 'Health' })
  await content.save(created.id, { office: 'Education' })
  await viewAs('ana')
  await assert.rejects(content.restoreVersion(created.id, 2), { code: 'forbidden' })
  await content.submit(created.id)
})

test('writers cannot approve their own text after it was public', async () => {
  // Joel writes, Carlo approves, Maria publishes.
  const publishNews = async () => {
    await viewAs('joel')
    const { id } = await content.create('news', sample.news)
    await content.submit(id)
    await viewAs('carlo')
    await content.approve(id)
    await viewAs('maria')
    await content.publish(id)
    return id
  }
  const reopen = {
    unpublish: id => content.unpublish(id),
    restore: async id => { await content.archive(id, { reason: 'finished' }); await content.restore(id) },
    'older version': id => content.restoreVersion(id, 1),
  }
  await login('maria')
  for (const [name, open] of Object.entries(reopen)) {
    const id = await publishNews()
    await open(id)
    await content.submit(id)
    await viewAs('joel')
    await assert.rejects(content.approve(id), { code: 'forbidden' }, name)
    await viewAs('carlo')
    await content.approve(id)
  }
  // Someone else's change to a published item is still fine for the first writer to check.
  const id = await publishNews()
  await content.save(id, { summary: 'Maria changed this.' })
  await content.submit(id)
  await viewAs('joel')
  await content.approve(id)
})

test('changing a schedule never publishes by accident and keeps the take-down date', async () => {
  await login('maria')
  const item = getDb().records.find(record => record.stage === 'approved')
  const at = hours => new Date(clock + hours * 3600000).toISOString()
  await content.publish(item.id, { publishAt: at(1), takeDownAt: at(5) })
  await assert.rejects(content.publish(item.id, { publishAt: at(-1) }), error => Boolean(error.fields.publishAt))
  assert.equal(stored(item.id).stage, 'scheduled')
  await content.publish(item.id, { publishAt: at(2) })
  assert.equal(stored(item.id).publishAt, at(2))
  assert.equal(stored(item.id).takeDownAt, at(5))
  await content.publish(item.id)
  assert.equal(stored(item.id).stage, 'published')
  assert.equal(stored(item.id).takeDownAt, at(5))
})

test('the changes tab shows links, pictures, formatting, address and search settings', () => {
  const before = { title: 'A', slug: 'a', body: '<p>Go <a target="_blank" href="https://a.example/">here</a></p>' }
  const show = change => changedFields('news', before, { ...before, ...change }).map(({ label, parts }) => [label, parts.filter(part => part.type === 'added').map(part => part.text).join('')])
  assert.deepEqual(show({}), [])
  assert.match(show({ body: before.body.replace('a.example', 'b.example') })[0][1], /https:\/\/b\.example/)
  assert.match(show({ body: before.body + '<img src="data:x" alt="Map">' })[0][1], /picture: Map/)
  assert.match(show({ body: before.body.replace('Go', '<strong>Go</strong>') })[0][1], /formatting/)
  assert.deepEqual(show({ slug: 'b' }), [['Page address', 'b']])
  assert.deepEqual(show({ seo: { index: 'No' } }), [['Show in search engines', 'No']])
  assert.deepEqual(show({ seo: { index: 'Yes', canonical: 'https://c.example/' } }), [['Main address, if this page is a copy', 'https://c.example/']])
})

test('a change near the end of a long article is still found', () => {
  const long = Array.from({ length: 3000 }, (_, n) => `word${n}`).join(' ')
  const parts = diffWords(long, long.replace('word2990', 'new'))
  assert.deepEqual(parts.filter(part => part.type !== 'same').map(part => part.text).sort(), ['new', 'word2990'])
  // Too different to match word by word: nothing may be left out.
  const other = long.replaceAll('word', 'other')
  const all = diffWords(long, other)
  assert.equal(all.filter(part => part.type !== 'added').map(part => part.text).join(''), long)
  assert.equal(all.filter(part => part.type !== 'removed').map(part => part.text).join(''), other)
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

test('two Super Admins always remain', async () => {
  await login('sofia')
  await assert.rejects(site.removeUser('rico'), { code: 'forbidden', message: /At least two Super Admins/ })
  await assert.rejects(site.setStatus('rico', 'paused'), { code: 'forbidden' })
  await assert.rejects(site.setAccess('rico', { role: 'editor', office: 'all' }), { code: 'forbidden' })
  await assert.rejects(site.setAccess('rico', { role: 'superadmin', office: 'all', custom: { users: false } }), { code: 'forbidden' })
  // With a third one, any of them can go, but only one.
  await site.setAccess('maria', { role: 'superadmin', office: 'all' })
  await viewAs('rico')
  await site.confirmAccess('maria', true)
  await site.removeUser('sofia')
  await assert.rejects(site.removeUser('maria'), { code: 'forbidden' })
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

test('due days follow the calendar in the Philippines', () => {
  const now = Date.parse('2026-12-28T02:00:00Z') // 10:00 in Manila
  const label = iso => dueLabel(dueDays(iso, now))
  assert.equal(label('2026-12-27T15:59:00Z'), '1 day late') // 23:59 the day before
  assert.equal(label('2026-12-28T04:00:00Z'), 'Today')
  assert.equal(label('2026-12-28'), 'Today')
  assert.equal(label('2026-12-28T16:00:00Z'), 'In 1 day') // midnight
})

test('date and time inputs use Philippine time in every time zone', () => {
  assert.equal(fromInput('2027-02-01T08:00'), '2027-02-01T00:00:00.000Z')
  assert.equal(toInput('2027-02-01T00:00:00.000Z'), '2027-02-01T08:00')
  assert.equal(fromInput(''), '')
  assert.equal(toInput('nonsense'), '')
})

test('two items never share an address, also not with a public copy or an older version', async () => {
  await login('maria')
  const slug = id => stored(id).data.slug
  const first = await content.create('news', sample.news)
  await content.save(first.id, { slug: 'renamed' })
  const second = await content.create('news', sample.news)
  await content.restoreVersion(first.id, 1)
  assert.notEqual(slug(first.id), slug(second.id))

  const live = getDb().records.find(record => record.type === 'news' && record.stage === 'published')
  const address = live.live.slug
  await content.save(live.id, { slug: 'moved' })
  const third = await content.create('news', { ...sample.news, title: live.data.title })
  assert.notEqual(slug(third.id), address)
})

test('any translated text needs a person to check it', () => {
  const errors = fil => validate('news', { ...sample.news, i18n: { fil } }, 'send')
  assert.ok(errors({ summary: 'Buod', checked: false })['i18n.fil'])
  assert.deepEqual(errors({ summary: 'Buod', checked: true }), {})
  assert.deepEqual(errors({ summary: '', checked: false }), {})
})

test('people can change their own name, and nothing else about their account', async () => {
  const before = await login('maria')
  const { role, email } = before
  await updateProfile({ name: '  Maria Santos  ', role: 'superadmin', email: 'other@example.com' })
  assert.equal(currentUser().name, 'Maria Santos')
  assert.equal(currentUser().role, role)
  assert.equal(currentUser().email, email)
  assert.equal(getDb().activity[0].action, 'changed their name')
  await assert.rejects(updateProfile({ name: '   ' }), error => Boolean(error.fields.name))
  await assert.rejects(updateProfile({ name: 'x'.repeat(81) }), error => Boolean(error.fields.name))
  await signOut()
  await assert.rejects(updateProfile({ name: 'Nobody' }), { code: 'signed-out' })
})

test('recheck dates clamp to the last day of shorter months', () => {
  const service = checkedAt => ({ type: 'services', stage: 'published', live: {}, checkedAt })
  const hotline = checkedAt => ({ type: 'offices', stage: 'published', live: { hotline: '911' }, checkedAt })

  assert.equal(recheckDue(service('2026-08-31T08:00:00.000Z'), clock).due, '2027-02-28T08:00:00.000Z')
  assert.equal(recheckDue(service('2027-08-31T08:00:00.000Z'), clock).due, '2028-02-29T08:00:00.000Z')
  assert.equal(recheckDue(hotline('2026-11-30T08:00:00.000Z'), clock).due, '2027-02-28T08:00:00.000Z')
  assert.equal(recheckDue(hotline('2027-11-30T08:00:00.000Z'), clock).due, '2028-02-29T08:00:00.000Z')
  assert.equal(recheckDue(hotline('2026-08-31T08:00:00.000Z'), clock).due, '2026-11-30T08:00:00.000Z')
  assert.equal(recheckDue(service('2026-03-15T08:00:00.000Z'), clock).due, '2026-09-15T08:00:00.000Z')
})
