import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fieldsFor } from '../../core/contentTypes.js'
import * as content from '../../core/services/contentService.js'
import { diffWords, textOf } from '../../core/text.js'
import { useAction, useFeedback } from '../../shared/hooks.js'
import { date, dateTime } from '../../shared/ui.jsx'

export const REVIEW_CHECKS = {
  alerts: ['Matches the official bulletin', 'Says what to do', 'Area and end time are right'],
  other: ['Matches the source', 'Dates and fees are right', 'Easy to understand', 'Pictures and private details are fine'],
}

// What a reader would call the value: a date in words, a picture by its name.
const plain = (field, value, media) => {
  if (!value) return String(value ?? '')
  if (field.type === 'rich') return textOf(value)
  if (field.type === 'datetime') return dateTime(value)
  if (field.type === 'date') return date(value)
  if (field.type === 'image') return media.find(item => item.id === value)?.title || 'Removed picture'
  return Array.isArray(value) ? value.join('; ') : String(value ?? '')
}

// Only the fields that differ between two copies.
export function changedFields(type, before, after, media = []) {
  const fields = fieldsFor(type).flatMap(field => [
    [field.label, plain(field, before?.[field.key], media), plain(field, after[field.key], media)],
    ...(field.translatable ? ['fil', 'ceb'].map(lang => [
      `${field.label} (${lang === 'fil' ? 'Filipino' : 'Cebuano'})`,
      plain(field, before?.i18n?.[lang]?.[field.key]), plain(field, after.i18n?.[lang]?.[field.key]),
    ]) : []),
  ])
  fields.push(['Search title', before?.seo?.title || '', after.seo?.title || ''], ['Search description', before?.seo?.description || '', after.seo?.description || ''])
  return fields.filter(([, old, next]) => old !== next).map(([label, old, next]) => ({ label, parts: diffWords(old, next) }))
}

export function useReview(record) {
  const navigate = useNavigate()
  const { ask } = useFeedback()
  const action = useAction()
  const alert = record.type === 'alerts'
  const labels = REVIEW_CHECKS[alert ? 'alerts' : 'other']
  const [ticked, setTicked] = useState([])
  const [comment, setComment] = useState('')
  const back = `/admin/${record.type}/${record.id}`

  async function approve() {
    if (alert) {
      const sure = await ask({ title: 'Send this alert to the public?', text: 'It appears on every page at once.', confirm: 'Confirm and send' })
      if (!sure) return
    }
    const done = await action.run(
      () => (alert ? content.confirmAlert(record.id) : content.approve(record.id)),
      alert ? 'The alert is live' : 'Approved. An Editor can now publish it.',
    )
    if (done) navigate(back)
  }

  async function sendBack() {
    const values = await ask({
      title: 'Ask for changes',
      fields: [{ key: 'comment', label: 'What needs to change?', type: 'textarea', required: true }],
      confirm: 'Send back',
      onSubmit: input => content.requestChanges(record.id, input.comment),
    })
    if (!values) return
    await action.run(async () => true, 'Sent back to the writer as a draft')
    navigate(back)
  }

  const addComment = async () => {
    if (await action.run(() => content.addComment(record.id, comment), 'Comment added')) setComment('')
  }

  return {
    labels, ticked, comment, setComment, addComment, approve, sendBack, busy: action.busy, errors: action.errors,
    remaining: labels.length - ticked.length,
    tick: (label, on) => setTicked(list => (on ? [...list, label] : list.filter(item => item !== label))),
  }
}
