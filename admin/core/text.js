// Small text helpers that work in the browser and in tests.
export const textOf = html => String(html || '')
  .replace(/<\/(p|h[1-6]|li)>|<br\s*\/?>/gi, ' ')
  .replace(/<[^>]*>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim()

// Like textOf, but also shows where links go and which pictures are there.
export const readable = html => textOf(String(html || '')
  .replace(/<a\b[^>]*?\bhref="([^"]*)"[^>]*>(.*?)<\/a>/gis, '$2 [link: $1]')
  .replace(/<img\b[^>]*>/gi, tag => ` [picture: ${tag.match(/\balt="([^"]*)"/i)?.[1] || 'no description'}] `))

const dateFormat = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeZone: 'Asia/Manila' })
const timeFormat = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' })
export const date = value => (value ? dateFormat.format(new Date(value)) : 'Never')
export const dateTime = value => (value ? timeFormat.format(new Date(value)) : 'Never')

// The Philippines is 8 hours ahead of UTC all year.
const MANILA = 8 * 3600000
const DAY = 86400000

// Calendar days in the Philippines from now until a date: 0 is today, below 0 is past.
export const daysUntil = (value, now) => Math.floor((new Date(value).getTime() + MANILA) / DAY) - Math.floor((new Date(now).getTime() + MANILA) / DAY)

// Date and time inputs have no time zone. They always show and take Philippine time, wherever the person is.
export function toInput(value) {
  const at = new Date(value).getTime()
  return Number.isNaN(at) ? '' : new Date(at + MANILA).toISOString().slice(0, 16)
}
export function fromInput(value) {
  const at = new Date(`${value}:00+08:00`)
  return Number.isNaN(at.getTime()) ? '' : at.toISOString()
}

const LIMIT = 1500 // words and spaces compared one by one

// Word-by-word difference: [{ type: 'same' | 'added' | 'removed', text }]
export function diffWords(before, after) {
  const words = value => String(value || '').split(/(\s+)/).filter(Boolean)
  const old = words(before)
  const next = words(after)
  // Skip the shared start and end, so a small change in a long text is always found.
  let start = 0
  while (start < old.length && start < next.length && old[start] === next[start]) start++
  let end = 0
  while (end < old.length - start && end < next.length - start && old.at(-1 - end) === next.at(-1 - end)) end++
  const middle = list => list.slice(start, list.length - end)
  // Past the limit, the rest is shown as removed and added without matching words.
  const a = middle(old).slice(0, LIMIT)
  const b = middle(next).slice(0, LIMIT)
  const table = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1])
  }
  const parts = []
  const push = (type, text) => {
    if (parts.at(-1)?.type === type) parts.at(-1).text += text
    else parts.push({ type, text })
  }
  if (start) push('same', old.slice(0, start).join(''))
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { push('same', a[i]); i++; j++ }
    else if (j < b.length && (i === a.length || table[i][j + 1] > table[i + 1][j])) push('added', b[j++])
    else push('removed', a[i++])
  }
  const rest = [middle(old).slice(LIMIT), middle(next).slice(LIMIT)]
  if (rest[0].length) push('removed', rest[0].join(''))
  if (rest[1].length) push('added', rest[1].join(''))
  if (end) push('same', old.slice(old.length - end).join(''))
  return parts
}
