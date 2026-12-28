import { read, write } from './browserStorage.js'

// Each setting becomes a data attribute on <html>. The styles are at the end of index.css.
const key = 'accessibility'
export const textSizes = [
  { value: '', label: 'Normal' },
  { value: 'large', label: 'Large' },
  { value: 'larger', label: 'Larger' },
]
export const switches = [
  { name: 'contrast', label: 'High contrast' },
  { name: 'underline', label: 'Underline links' },
  { name: 'spacing', label: 'More text spacing' },
  { name: 'still', label: 'Stop animations' },
]
const names = ['text', ...switches.map(({ name }) => name)]

export function savedSettings() {
  try {
    return JSON.parse(read(key)) ?? {}
  } catch {
    return {}
  }
}

export function applySettings(settings) {
  for (const name of names) {
    if (settings[name]) document.documentElement.dataset[name] = settings[name]
    else delete document.documentElement.dataset[name]
  }
}

export function saveSettings(settings) {
  const chosen = Object.fromEntries(Object.entries(settings).filter(([, value]) => value))
  write(key, Object.keys(chosen).length > 0 ? JSON.stringify(chosen) : '')
  applySettings(chosen)
}
