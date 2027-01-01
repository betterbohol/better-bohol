// Text that was typed in the editor and not saved. It is kept in this browser, so that a refresh or
// a lost signal does not lose it, and offered back when the same person opens the editor again.
import { keys, read, write } from '../../src/browserStorage.js'

const PREFIX = 'bb-admin-recovery-'
export const DRAFT_DAYS = 14 // The Cookie page names this too.

let stopped = false

export const draftKey = (userId, type, id) => `${PREFIX}${userId}-${type}-${id}`

export function readDraft(key) {
  try {
    return JSON.parse(read(key))
  } catch {
    return null
  }
}

// The revision tells whether someone else saved after this text was kept.
// When the browser is out of space, the warning about unsaved changes still protects the work.
export function keepDraft(key, data, revision) {
  if (!stopped) write(key, JSON.stringify({ data, revision, at: Date.now() }))
}

export const clearDraft = key => { write(key, '') }

// How many texts are kept: of this person, and of everybody who used this browser.
export const countDrafts = userId => ({ own: keys(draftKey(userId, '', '').slice(0, -1)).length, all: keys(PREFIX).length })

export function removeDrafts() {
  keys(PREFIX).forEach(clearDraft)
}

export function removeOldDrafts(now = Date.now()) {
  for (const key of keys(PREFIX)) if (!(now - readDraft(key)?.at < DRAFT_DAYS * 86400000)) clearDraft(key)
}

// While somebody signs out after removing their text, an open editor must not keep it again.
export const stopKeeping = on => { stopped = on }
export const keepsDrafts = () => !stopped
