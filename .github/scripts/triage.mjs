// Labels pull requests and issues, asks for reviews, and answers /assign. Settings: .github/triage.json.
//
// It runs with permission to change labels, also for pull requests from forks. So it must never
// download, run or paste code or text from a pull request: it only reads facts through GitHub's API.
import { appendFile, readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

export const STATUS = { review: 'status: needs review', changes: 'status: changes requested', approved: 'status: approved' }
export const TRIAGE = 'status: needs triage'
const NEW_LABELS = {
  [STATUS.review]: ['fbca04', 'Waiting for a reviewer'],
  [STATUS.changes]: ['d93f0b', 'Waiting for the author'],
  [STATUS.approved]: ['0e8a16', 'Ready to merge'],
  [TRIAGE]: ['ededed', 'Needs a priority'],
}
const TYPES = { fix: 'bug', feat: 'enhancement', docs: 'documentation' }

// "src/" is a folder, "*.md" an ending, and anything else a whole path.
const matches = (path, pattern) => (pattern.startsWith('*') ? path.endsWith(pattern.slice(1)) : pattern.endsWith('/') ? path.startsWith(pattern) : path === pattern)

const same = (a, b) => a.toLowerCase() === b.toLowerCase()

export function sizeOf(files, ignored) {
  const lines = files.filter(file => !ignored.some(pattern => matches(file.path, pattern))).reduce((sum, file) => sum + file.additions + file.deletions, 0)
  return lines <= 50 ? 'size: small' : lines <= 300 ? 'size: medium' : 'size: large'
}

export function statusOf({ isDraft, reviews, pushedAt }) {
  if (isDraft) return ''
  // Changes were asked for, and nothing was pushed since.
  if (reviews.some(review => review.state === 'CHANGES_REQUESTED' && review.submittedAt >= pushedAt)) return STATUS.changes
  if (reviews.some(review => review.state === 'CHANGES_REQUESTED')) return STATUS.review
  return reviews.some(review => review.state === 'APPROVED') ? STATUS.approved : STATUS.review
}

// Who to ask, or nobody. load says how many reviews each person already has waiting.
export function reviewersFor(pr, config, load = {}) {
  if (pr.isDraft) return []
  // After new commits, ask the people who wanted changes to look again.
  const again = pr.reviews.filter(review => review.state === 'CHANGES_REQUESTED' && review.submittedAt < pr.pushedAt).map(review => review.login)
  const missing = again.filter(login => !pr.requested.some(name => same(name, login)))
  if (missing.length) return missing
  if (pr.requested.length || pr.reviews.length) return []
  const others = list => list.filter(login => !same(login, pr.author))
  const [first] = others(config.reviewers)
  if (first) return [first]
  // Their own pull request: ask the backup with the least waiting, taking turns when equal.
  const backups = others(config.backupReviewers)
  const least = Math.min(...backups.map(login => load[login] ?? 0))
  const free = backups.filter(login => (load[login] ?? 0) === least)
  return free.length ? [free[pr.number % free.length]] : []
}

export function planPr(pr, config, load) {
  const paths = pr.files.map(file => file.path)
  const type = TYPES[/^(\w+)(\([^)]*\))?!?:/.exec(pr.title)?.[1].toLowerCase()]
  const size = sizeOf(pr.files, config.ignoreForSize)
  const status = statusOf(pr)
  const wanted = [
    ...Object.entries(config.areas).filter(([, patterns]) => paths.some(path => patterns.some(pattern => matches(path, pattern)))).map(([label]) => label),
    size,
    ...(type && !Object.values(TYPES).some(label => pr.labels.includes(label)) ? [type] : []),
    ...(status ? [status] : []),
  ]
  return {
    add: [...new Set(wanted)].filter(label => !pr.labels.includes(label)),
    // Only sizes and statuses are taken off again. Everything else a person added stays.
    remove: pr.labels.filter(label => (label.startsWith('size: ') && label !== size) || (Object.values(STATUS).includes(label) && label !== status)),
    reviewers: reviewersFor(pr, config, load),
  }
}

export function planIssue(labels) {
  const sorted = labels.some(label => label.startsWith('priority: '))
  return { add: !sorted && !labels.includes(TRIAGE) ? [TRIAGE] : [], remove: sorted && labels.includes(TRIAGE) ? [TRIAGE] : [] }
}

// The answer to a comment, or null when it is not a command.
export function planComment({ body, login, assignees, open }, limit) {
  const command = /^\/(assign|unassign)$/i.exec(body.trim())?.[1].toLowerCase()
  if (!command) return null
  const mine = assignees.some(name => same(name, login))
  if (command === 'unassign') return mine ? { unassign: true } : { reply: `@${login}, you are not assigned to this issue.` }
  if (mine) return { reply: `@${login}, this issue is already yours.` }
  if (assignees.length) return { reply: `@${login}, someone is already working on this issue. Please choose another one, or ask here whether they need help.` }
  if (open >= limit) return { reply: `@${login}, you already have ${open} open issues. Please finish one first, or comment \`/unassign\` on it.` }
  return { assign: true }
}

const QUERY = `query($owner: String!, $name: String!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequests(states: OPEN, first: 25, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        number title isDraft author { login }
        labels(first: 50) { nodes { name } }
        files(first: 100) { nodes { path additions deletions } }
        reviewRequests(first: 20) { nodes { requestedReviewer { ... on User { login } } } }
        latestOpinionatedReviews(first: 20, writersOnly: true) { nodes { state submittedAt author { login } } }
        commits(last: 1) { nodes { commit { committedDate } } }
      }
    }
  }
}`

export const toPr = node => ({
  number: node.number, title: node.title, isDraft: node.isDraft, author: node.author?.login ?? 'ghost',
  labels: node.labels.nodes.map(label => label.name),
  files: node.files?.nodes ?? [],
  requested: node.reviewRequests.nodes.map(request => request.requestedReviewer?.login ?? 'team'),
  reviews: (node.latestOpinionatedReviews?.nodes ?? []).filter(review => review.author).map(review => ({ login: review.author.login, state: review.state, submittedAt: review.submittedAt })),
  pushedAt: node.commits.nodes[0]?.commit.committedDate ?? '',
})

async function main() {
  const { GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_EVENT_NAME, GITHUB_EVENT_PATH, GITHUB_STEP_SUMMARY, DRY_RUN } = process.env
  const config = JSON.parse(await readFile(new URL('../triage.json', import.meta.url), 'utf8'))
  const event = GITHUB_EVENT_PATH ? JSON.parse(await readFile(GITHUB_EVENT_PATH, 'utf8')) : {}
  const [owner, name] = GITHUB_REPOSITORY.split('/')
  let failed = false

  async function api(method, path, body) {
    const response = await fetch(`https://api.github.com${path}`, {
      method, signal: AbortSignal.timeout(20000),
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'triage' },
      body: body && JSON.stringify(body),
    })
    const answer = response.status === 204 ? null : await response.json()
    if (!response.ok) throw Object.assign(new Error(`${method} ${path}: ${response.status} ${answer?.message ?? ''}`), { status: response.status })
    return answer
  }
  const repo = `/repos/${GITHUB_REPOSITORY}`

  async function note(text) {
    console.log(text)
    if (GITHUB_STEP_SUMMARY) await appendFile(GITHUB_STEP_SUMMARY, `- ${text}\n`)
  }
  // One change that fails must not stop the others.
  async function change(text, work) {
    if (DRY_RUN) return note(`would ${text}`)
    try {
      await work()
      await note(text)
    } catch (error) {
      failed = true
      await note(`FAILED to ${text}: ${error.message}`)
    }
  }

  async function setLabels(number, { add, remove }) {
    if (add.length) await change(`add ${add.join(', ')} to #${number}`, () => api('POST', `${repo}/issues/${number}/labels`, { labels: add }))
    for (const label of remove) {
      await change(`remove ${label} from #${number}`, () => api('DELETE', `${repo}/issues/${number}/labels/${encodeURIComponent(label)}`).catch(error => { if (error.status !== 404) throw error }))
    }
  }

  if (GITHUB_EVENT_NAME === 'issue_comment') {
    const { issue, comment } = event
    const { login } = comment.user
    const command = { body: comment.body, login, assignees: issue.assignees.map(user => user.login), open: 0 }
    if (issue.pull_request || issue.state !== 'open' || comment.user.type === 'Bot' || !planComment(command, config.maxAssigned)) return
    const mine = await api('GET', `${repo}/issues?state=open&per_page=100&assignee=${encodeURIComponent(login)}`)
    command.open = mine.filter(item => !item.pull_request).length
    const plan = planComment(command, config.maxAssigned)
    const people = { assignees: [login] }
    if (plan.assign) await change(`assign ${login} to #${issue.number}`, () => api('POST', `${repo}/issues/${issue.number}/assignees`, people))
    if (plan.unassign) await change(`unassign ${login} from #${issue.number}`, () => api('DELETE', `${repo}/issues/${issue.number}/assignees`, people))
    if (plan.reply) await change(`answer ${login} on #${issue.number}`, () => api('POST', `${repo}/issues/${issue.number}/comments`, { body: plan.reply }))
    else await change(`react on #${issue.number}`, () => api('POST', `${repo}/issues/comments/${comment.id}/reactions`, { content: '+1' }))
    if (failed) process.exitCode = 1
    return
  }

  const existing = []
  for (let page = 1; ; page++) {
    const labels = await api('GET', `${repo}/labels?per_page=100&page=${page}`)
    existing.push(...labels.map(label => label.name))
    if (labels.length < 100) break
  }
  for (const [label, [color, description]] of Object.entries(NEW_LABELS)) {
    if (!existing.includes(label)) await change(`create the label ${label}`, () => api('POST', `${repo}/labels`, { name: label, color, description }))
  }

  if (GITHUB_EVENT_NAME === 'issues') {
    // Read it again: it may have changed since the event.
    const labels = await api('GET', `${repo}/issues/${event.issue.number}/labels?per_page=100`)
    await setLabels(event.issue.number, planIssue(labels.map(label => label.name)))
  } else {
    const prs = []
    let after = null
    do {
      const { data, errors } = await api('POST', '/graphql', { query: QUERY, variables: { owner, name, after } })
      if (errors) throw new Error(errors.map(error => error.message).join('; '))
      const { nodes, pageInfo } = data.repository.pullRequests
      prs.push(...nodes.map(toPr))
      after = pageInfo.hasNextPage ? pageInfo.endCursor : null
    } while (after)

    const load = {}
    for (const login of prs.flatMap(pr => pr.requested)) load[login] = (load[login] ?? 0) + 1
    // An event about one pull request changes only that one. All other runs look at every open one.
    const only = event.pull_request?.number
    for (const pr of prs.filter(item => !only || item.number === only)) {
      const plan = planPr(pr, config, load)
      await setLabels(pr.number, plan)
      for (const login of plan.reviewers) {
        load[login] = (load[login] ?? 0) + 1
        await change(`ask ${login} to review #${pr.number}`, () => api('POST', `${repo}/pulls/${pr.number}/requested_reviewers`, { reviewers: [login] }))
      }
    }
  }
  if (failed) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
