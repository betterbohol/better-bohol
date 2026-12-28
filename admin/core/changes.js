// What differs between two copies of an item, in words a reviewer can read.
import { fieldsFor } from './contentTypes.js'
import { date, dateTime, diffWords, readable } from './text.js'

// What a reader would call the value: a date in words, a picture by its name.
const plain = (field, value, media) => {
  if (!value) return String(value ?? '')
  if (field.type === 'rich') return readable(value)
  if (field.type === 'datetime') return dateTime(value)
  if (field.type === 'date') return date(value)
  if (field.type === 'image') return media.find(item => item.id === value)?.title || 'Removed picture'
  return Array.isArray(value) ? value.join('; ') : String(value)
}

// Only the fields that differ between two copies: [{ label, parts }]
export function changedFields(type, before, after, media = []) {
  const changes = []
  const add = (label, old, next) => { if (old !== next) changes.push({ label, parts: diffWords(old, next) }) }

  const compare = (field, label, old, next) => {
    const from = plain(field, old, media)
    const to = plain(field, next, media)
    add(label, from, to)
    // The words match but the content does not, such as new bold text or another picture with the same name.
    if (from === to && ['rich', 'image'].includes(field.type) && (old || '') !== (next || '')) {
      changes.push({ label, parts: [{ type: 'added', text: field.type === 'image' ? 'A different picture with the same name' : 'Same words, but the formatting or a picture changed' }] })
    }
  }

  for (const field of fieldsFor(type)) {
    compare(field, field.label, before?.[field.key], after[field.key])
    if (!field.translatable) continue
    for (const [lang, name] of [['fil', 'Filipino'], ['ceb', 'Cebuano']]) {
      compare(field, `${field.label} (${name})`, before?.i18n?.[lang]?.[field.key], after.i18n?.[lang]?.[field.key])
    }
  }

  // Alerts have no page of their own, so they have no address.
  if (type !== 'alerts') add('Page address', before?.slug || '', after.slug || '')
  add('Search title', before?.seo?.title || '', after.seo?.title || '')
  add('Search description', before?.seo?.description || '', after.seo?.description || '')
  add('Show in search engines', before?.seo?.index || 'Yes', after.seo?.index || 'Yes')
  add('Main address, if this page is a copy', before?.seo?.canonical || '', after.seo?.canonical || '')
  return changes
}
