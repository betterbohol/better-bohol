// One description per content type drives its list, editor, validation and preview.
import { OFFICES, TOWNS } from './constants.js'
import { textOf } from './text.js'

const title = { key: 'title', label: 'Title', type: 'text', required: true, max: 120, translatable: true }
const summary = { key: 'summary', label: 'Summary, shown on cards', type: 'textarea', required: true, max: 240, translatable: true }
const office = { key: 'office', label: 'Office', type: 'select', options: OFFICES, required: true, side: true }
const tags = { key: 'tags', label: 'Tags', type: 'tags', side: true, help: 'Separate with commas.' }
const image = { key: 'image', label: 'Picture', type: 'image' }
const caption = { key: 'caption', label: 'Picture caption', type: 'text', max: 160 }
const source = label => ({ key: 'sourceUrl', label, type: 'url', requiredToSend: true, help: 'The official page this comes from, starting with https://' })
const category = options => ({ key: 'category', label: 'Category', type: 'select', options, required: true, side: true })

export const TRANSACTIONS = { Simple: 3, Complex: 7, 'Highly technical': 20 }
export const ALERT_LEVELS = ['Advisory: stay informed', 'Watch: get ready', 'Warning: act now']

export const TYPES = {
  news: {
    label: 'News', about: 'Write updates, send them for review, and publish what is approved.', singular: 'article', newLabel: 'New article', translatable: true,
    fields: [
      title, summary,
      { key: 'body', label: 'Article', type: 'rich', required: true, translatable: true },
      image, caption, source('Source link'),
      office, category(['News', 'Announcement', 'Press release', 'Public advisory']), tags,
    ],
  },
  services: {
    label: 'Services', about: 'What to bring, the steps, the time and the fee for each service.', singular: 'service', newLabel: 'Add service', translatable: true,
    fields: [
      { ...title, label: 'Service name' }, summary,
      { key: 'requirements', label: 'What to bring', type: 'list', required: true, help: 'One item per line.' },
      { key: 'steps', label: 'Steps', type: 'list', required: true, help: 'One step per line, in order.' },
      { key: 'transaction', label: 'Transaction type', type: 'select', options: Object.keys(TRANSACTIONS), required: true, help: 'The law allows 3, 7 or 20 working days.' },
      { key: 'processingDays', label: 'Working days it takes', type: 'number', required: true },
      { key: 'fee', label: 'Fee', type: 'text', required: true, max: 120 },
      { key: 'body', label: 'More details', type: 'rich', translatable: true },
      source('Citizen’s Charter link'),
      { key: 'charterPage', label: 'Charter page or section', type: 'text', max: 60 },
      office, category(['Business', 'Civil registry', 'Health', 'Social welfare', 'Agriculture', 'Education']), tags,
    ],
  },
  offices: {
    label: 'Offices', about: 'Who does what, and how to reach them.', singular: 'office', newLabel: 'Add office',
    fields: [
      { ...title, label: 'Office name', translatable: false },
      { ...summary, translatable: false, label: 'What this office does' },
      { key: 'responsibilities', label: 'Responsibilities', type: 'list', required: true, help: 'One per line.' },
      { key: 'head', label: 'Office head', type: 'text', max: 120 },
      { key: 'personnel', label: 'Officials and personnel', type: 'list', help: 'One per line: name, position.' },
      { key: 'address', label: 'Address', type: 'text', required: true, max: 160 },
      { key: 'phone', label: 'Phone', type: 'text', required: true, max: 40 },
      { key: 'hotline', label: 'Emergency hotline', type: 'text', max: 40, help: 'Hotlines are rechecked every 3 months.' },
      { key: 'email', label: 'Email', type: 'email', max: 120 },
      { key: 'hours', label: 'Office hours', type: 'text', required: true, max: 80 },
      source('Source link'),
      office, category(['Department', 'Provincial office', 'Council office', 'Hotline desk']),
      { key: 'parent', label: 'Reports to', type: 'select', options: OFFICES, side: true },
    ],
  },
  events: {
    label: 'Events', about: 'Public events. They move to the archive when they end.', singular: 'event', newLabel: 'Add event', translatable: true,
    fields: [
      title, summary,
      { key: 'startsAt', label: 'Starts', type: 'datetime', required: true },
      { key: 'endsAt', label: 'Ends', type: 'datetime', required: true },
      { key: 'venue', label: 'Place', type: 'text', required: true, max: 160 },
      { key: 'town', label: 'Town', type: 'select', options: TOWNS, required: true },
      { key: 'organizer', label: 'Organizer', type: 'text', max: 120 },
      { key: 'body', label: 'Details', type: 'rich', translatable: true },
      image, caption, source('Source link'),
      office, category(['Festival', 'Government', 'Tourism', 'Community']), tags,
    ],
  },
  documents: {
    label: 'Documents', about: 'Budgets, ordinances, forms and other public files.', singular: 'document', newLabel: 'Add document',
    fields: [
      { ...title, translatable: false },
      { ...summary, translatable: false, label: 'Short description' },
      { key: 'fileName', label: 'File', type: 'file', required: true, help: 'This prototype keeps only the file name.' },
      { key: 'referenceNo', label: 'Reference number', type: 'text', max: 60 },
      { key: 'issuedOn', label: 'Date issued', type: 'date', required: true },
      source('Source link'),
      office,
      category(['Budget', 'Procurement', 'Bids and awards', 'Financial report', 'Accomplishment report', 'Public disclosure', 'Ordinance', 'Resolution', 'Form']),
      tags,
    ],
  },
  alerts: {
    label: 'Alerts', about: 'Official warnings, confirmed by two people. They end on their own.', singular: 'alert', newLabel: 'New alert',
    fields: [
      { key: 'level', label: 'Level', type: 'select', options: ALERT_LEVELS, required: true },
      { key: 'kind', label: 'Type', type: 'select', options: ['Typhoon', 'Flood', 'Earthquake', 'Road closure', 'Health', 'Power or water'], required: true },
      { key: 'area', label: 'Where', type: 'select', options: ['Whole province', ...TOWNS], required: true },
      { ...title, label: 'Headline', max: 80, translatable: false },
      { ...summary, label: 'What people should do', translatable: false },
      source('Official source link'),
      { key: 'endsAt', label: 'Ends on', type: 'datetime', required: true },
      office,
    ],
  },
}

export const fieldsFor = type => TYPES[type].fields

export const slugify = value => String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)

export const emptyData = type => Object.fromEntries(
  fieldsFor(type).map(field => [field.key, ['list', 'tags'].includes(field.type) ? [] : '']),
)

export function isBlank(field, value) {
  if (field.type === 'rich') return !textOf(value)
  if (Array.isArray(value)) return !value.some(item => item.trim())
  return value === undefined || value === null || String(value).trim() === ''
}

export const validUrl = value => /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(value || '')

// stage is 'draft' (only a title is needed) or 'send' (ready for review or publishing).
export function validate(type, data, stage = 'draft', media = []) {
  const errors = {}
  for (const field of fieldsFor(type)) {
    const value = data[field.key]
    const blank = isBlank(field, value)
    if (field.key === 'title' && blank) errors.title = `Add a ${field.label.toLowerCase()} before saving.`
    else if (stage === 'send' && (field.required || field.requiredToSend) && blank) errors[field.key] = `${field.label} is needed before this can be sent.`
    else if (!blank && field.max && String(value).length > field.max) errors[field.key] = `${field.label} can be up to ${field.max} characters. It has ${String(value).length}.`
    else if (!blank && field.type === 'url' && !validUrl(value)) errors[field.key] = 'Enter a full link, such as https://example.gov.ph/page'
    else if (!blank && field.type === 'email' && !/^\S+@\S+\.\S+$/.test(value)) errors[field.key] = 'Enter an email address, such as office@example.gov.ph'
    else if (!blank && field.type === 'number' && !(Number(value) >= 0)) errors[field.key] = 'Enter a number, 0 or more.'
  }
  if (data.startsAt && data.endsAt && new Date(data.endsAt) <= new Date(data.startsAt)) errors.endsAt = 'The end must be after the start.'
  if (stage === 'send') {
    if (type === 'alerts' && data.endsAt && new Date(data.endsAt) <= new Date()) errors.endsAt = 'Choose an end time in the future.'
    if (type === 'services' && TRANSACTIONS[data.transaction] && Number(data.processingDays) > TRANSACTIONS[data.transaction]) {
      errors.processingDays = `A ${data.transaction.toLowerCase()} transaction can take at most ${TRANSACTIONS[data.transaction]} working days.`
    }
    const picture = data.image && media.find(item => item.id === data.image)
    if (picture && !picture.alt.trim()) errors.image = 'This picture has no description. Add one in Media.'
    if (picture && picture.consent === 'missing') errors.image = 'Consent for this picture is missing. Record it in Media.'
    for (const [lang, text] of Object.entries(data.i18n || {})) {
      const written = Object.entries(text).some(([key, value]) => key !== 'checked' && textOf(value))
      if (written && !text.checked) errors[`i18n.${lang}`] = `The ${lang === 'fil' ? 'Filipino' : 'Cebuano'} text needs a person to check it.`
    }
  }
  return errors
}

// Ticks itself from the content, so nobody can claim what is not there.
export function checklist(type, data, media = []) {
  const has = key => fieldsFor(type).some(field => field.key === key)
  const items = []
  if (has('sourceUrl')) items.push({ label: 'Source link added', ok: validUrl(data.sourceUrl) })
  if (has('summary')) items.push({ label: 'Summary written', ok: Boolean(data.summary?.trim()) })
  if (has('image') && data.image) {
    const picture = media.find(item => item.id === data.image)
    items.push({ label: 'Picture has a description', ok: Boolean(picture?.alt.trim()) })
    items.push({ label: 'Picture can be used', ok: Boolean(picture && picture.consent !== 'missing') })
  }
  if (TYPES[type].translatable) {
    items.push({ label: 'Translation added and checked', ok: Object.values(data.i18n || {}).some(text => text.title && text.checked), optional: true })
  }
  return items
}
