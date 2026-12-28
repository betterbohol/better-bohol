// Small text helpers that work in the browser and in tests.
export const textOf = html => String(html || '')
  .replace(/<\/(p|h[1-6]|li)>|<br\s*\/?>/gi, ' ')
  .replace(/<[^>]*>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim()

// Word-by-word difference: [{ type: 'same' | 'added' | 'removed', text }]
export function diffWords(before, after) {
  const a = String(before || '').split(/(\s+)/).filter(Boolean).slice(0, 1500)
  const b = String(after || '').split(/(\s+)/).filter(Boolean).slice(0, 1500)
  const table = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1])
  }
  const parts = []
  const push = (type, text) => {
    if (parts.at(-1)?.type === type) parts.at(-1).text += text
    else parts.push({ type, text })
  }
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { push('same', a[i]); i++; j++ }
    else if (j < b.length && (i === a.length || table[i][j + 1] >= table[i + 1][j])) push('added', b[j++])
    else push('removed', a[i++])
  }
  return parts
}
