import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { countDrafts, DRAFT_DAYS, draftKey, keepDraft, readDraft, removeDrafts, removeOldDrafts, stopKeeping } from '../core/drafts.js'

const methods = { getItem(key) { return this[key] ?? null }, setItem(key, value) { this[key] = value }, removeItem(key) { delete this[key] } }
let storage
beforeEach(() => {
  storage = Object.create(methods)
  storage['bb-admin-db-3'] = 'saved work'
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
  stopKeeping(false)
  keepDraft(draftKey('ana', 'news', 'new'), { title: 'Ana' }, 1)
  keepDraft(draftKey('ana', 'alerts', 'a1'), { title: 'Ana too' }, 2)
  keepDraft(draftKey('ben', 'news', 'new'), { title: 'Ben' }, 1)
})

test('unsaved text is counted, and removing it leaves only saved work', () => {
  assert.equal(readDraft(draftKey('ana', 'news', 'new')).data.title, 'Ana')
  assert.deepEqual(countDrafts('ana'), { own: 2, all: 3 })
  assert.deepEqual(countDrafts('an'), { own: 0, all: 3 })

  stopKeeping(true)
  removeDrafts()
  keepDraft(draftKey('ana', 'news', 'new'), { title: 'An open editor' }, 1)
  assert.deepEqual(Object.keys(storage), ['bb-admin-db-3'])
})

test('unsaved text is removed after a number of days, and so is text without a date', () => {
  storage['bb-admin-recovery-cora-news-new'] = 'not readable'
  const days = 86400000
  removeOldDrafts(Date.now() + DRAFT_DAYS * days - 60000)
  assert.deepEqual(countDrafts('ana'), { own: 2, all: 3 })
  removeOldDrafts(Date.now() + DRAFT_DAYS * days)
  assert.deepEqual(Object.keys(storage), ['bb-admin-db-3'])
})
