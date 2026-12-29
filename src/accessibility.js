import { create } from 'zustand'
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

function saved() {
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

// const settings = useAccessibility(state => state.settings)
// Outside components, use useAccessibility.getState().
export const useAccessibility = create((set, get) => ({
  settings: saved(),
  // An empty value turns a setting off.
  change: changes => set({ settings: { ...get().settings, ...changes } }),
  reset: () => set({ settings: {} }),
}))

// Every change is shown and saved here, wherever it was made.
useAccessibility.subscribe(({ settings }) => {
  const chosen = Object.fromEntries(Object.entries(settings).filter(([, value]) => value))
  write(key, Object.keys(chosen).length > 0 ? JSON.stringify(chosen) : '')
  applySettings(chosen)
})
