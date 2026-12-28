// Remembers in the visitor's browser when the email updates pop-up may appear next.
// It holds only a date, which does not identify anyone and is never sent anywhere.
// The short name and base 36 date keep it from standing out in the browser's storage. They do not
// protect it, so never keep anything private here. The Cookie Policy explains it to visitors.
const key = '_v'
const oldKey = 'better-bohol-updates' // held a plain date or "never"
const never = 8.64e15 // the last date JavaScript can hold
const pause = 30 * 24 * 60 * 60 * 1000 // 30 days

// Browsers can block storage. sessionStorage, which lasts until the tab closes, is the second choice.
function firstWorking(action) {
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      return action(window[name])
    } catch {
      // Try the next one.
    }
  }
  return null
}

export function mayShow() {
  return firstWorking(storage => {
    const old = storage.getItem(oldKey)
    if (old) {
      storage.setItem(key, (old === 'never' ? never : Number(old) || 0).toString(36))
      storage.removeItem(oldKey)
    }
    return !(parseInt(storage.getItem(key), 36) > Date.now())
  }) ?? false
}

const save = date => firstWorking(storage => {
  storage.setItem(key, date.toString(36))
  return true
}) ?? false

// Both answer false when nothing could be saved.
export const pauseUpdates = () => save(Date.now() + pause)
export const stopUpdates = () => save(never)
