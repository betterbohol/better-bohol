// Browsers can block storage. The site must keep working without it.
export function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

// Answers false when nothing could be saved. An empty value removes the entry.
export function write(key, value) {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

// The names of everything saved that starts with this text.
export function keys(start) {
  try {
    return Object.keys(localStorage).filter(key => key.startsWith(start))
  } catch {
    return []
  }
}
