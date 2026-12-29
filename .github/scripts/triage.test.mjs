import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { planComment, planIssue, planPr, reviewersFor, STATUS, statusOf, toPr, TRIAGE } from './triage.mjs'

const config = JSON.parse(await readFile(new URL('../triage.json', import.meta.url), 'utf8'))
const people = { reviewers: ['lead'], backupReviewers: ['ana', 'ben', 'carl'] }
const file = (path, additions = 1) => ({ path, additions, deletions: 0 })
const pr = extra => ({ number: 1, title: 'Change', isDraft: false, author: 'someone', labels: [], files: [], requested: [], reviews: [], pushedAt: '2026-01-02T00:00:00Z', ...extra })
const review = (login, state, submittedAt) => ({ login, state, submittedAt })
const before = '2026-01-01T00:00:00Z'
const later = '2026-01-03T00:00:00Z'

test('settings: folders and files exist', async () => {
  const paths = [...Object.values(config.areas).flat(), ...config.ignoreForSize].filter(path => !path.startsWith('*'))
  await Promise.all(paths.map(path => access(new URL(`../../${path}`, import.meta.url))))
})

test('labels follow the files, the title and the size', () => {
  const plan = planPr(pr({ title: 'fix(admin): dates', files: [file('README.md', 40), file('package-lock.json', 9000)] }), config)
  assert.deepEqual(plan, { add: ['documentation', 'size: small', 'bug', STATUS.review], remove: [], reviewers: [config.reviewers[0]] })
  assert.ok(planPr(pr({ files: [file('src/x', 301)] }), config).add.includes('size: large'))
})

test('labels from people stay, and nothing repeats', () => {
  const labels = ['bug', 'help wanted', 'size: large', STATUS.changes]
  const plan = planPr(pr({ title: 'feat: x', labels }), config)
  assert.deepEqual([plan.add, plan.remove], [['size: small', STATUS.review], ['size: large', STATUS.changes]])
  const done = labels.filter(label => !plan.remove.includes(label)).concat(plan.add)
  const again = planPr(pr({ title: 'feat: x', labels: done, requested: ['lead'] }), config)
  assert.deepEqual(again, { add: [], remove: [], reviewers: [] })
})

test('the status follows the reviews', () => {
  assert.equal(statusOf(pr({ isDraft: true })), '')
  assert.equal(statusOf(pr({})), STATUS.review)
  assert.equal(statusOf(pr({ reviews: [review('lead', 'APPROVED', later)] })), STATUS.approved)
  assert.equal(statusOf(pr({ reviews: [review('lead', 'APPROVED', later), review('ana', 'CHANGES_REQUESTED', later)] })), STATUS.changes)
  assert.equal(statusOf(pr({ reviews: [review('ana', 'CHANGES_REQUESTED', before)] })), STATUS.review)
})

test('nobody is asked to review their own work, and backups take turns', () => {
  assert.deepEqual(reviewersFor(pr({}), people), ['lead'])
  assert.deepEqual(reviewersFor(pr({ isDraft: true }), people), [])
  assert.deepEqual(reviewersFor(pr({ requested: ['ana'] }), people), [])
  assert.deepEqual(reviewersFor(pr({ reviews: [review('ana', 'APPROVED', later)] }), people), [])
  const own = number => reviewersFor(pr({ author: 'Lead', number }), people, { ana: 1 })
  assert.deepEqual([own(1), own(2)], [['carl'], ['ben']])
  assert.deepEqual(reviewersFor(pr({ author: 'lead' }), { reviewers: ['lead'], backupReviewers: [] }), [])
  // New commits after a request for changes.
  const reviews = [review('ana', 'CHANGES_REQUESTED', before)]
  assert.deepEqual(reviewersFor(pr({ reviews }), people), ['ana'])
  assert.deepEqual(reviewersFor(pr({ reviews, requested: ['ana'] }), people), [])
})

test('issues wait for a priority', () => {
  assert.deepEqual(planIssue(['bug']), { add: [TRIAGE], remove: [] })
  assert.deepEqual(planIssue(['bug', TRIAGE, 'priority: low']), { add: [], remove: [TRIAGE] })
  assert.deepEqual(planIssue(['priority: low']), { add: [], remove: [] })
})

test('/assign gives a free issue to one person', () => {
  const say = (body, extra) => planComment({ body, login: 'ana', assignees: [], open: 0, ...extra }, 3)
  assert.equal(say('I would like to /assign this'), null)
  assert.deepEqual(say(' /Assign\n'), { assign: true })
  assert.match(say('/assign', { assignees: ['ben'] }).reply, /someone is already/)
  assert.match(say('/assign', { open: 3 }).reply, /already have 3/)
  assert.deepEqual(say('/unassign', { assignees: ['Ana'] }), { unassign: true })
  assert.match(say('/unassign').reply, /not assigned/)
})

test('deleted accounts and teams do not stop it', () => {
  const none = { nodes: [] }
  const node = { number: 1, title: 'x', isDraft: false, author: null, labels: none, files: null, reviewRequests: { nodes: [{ requestedReviewer: null }] }, latestOpinionatedReviews: null, commits: none }
  assert.deepEqual(planPr(toPr(node), config).reviewers, [])
})
