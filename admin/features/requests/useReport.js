import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as requests from '../../core/services/requestService.js'
import { useAction, useFeedback } from '../../shared/hooks.js'

export function useReport(report) {
  const { ask } = useFeedback()
  const action = useAction()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const [contact, setContact] = useState(null)

  // Only claims what has happened: the sent sentence appears after sending.
  const template = report.sentToOffice
    ? `Thank you for your report. We sent it to the ${report.sentToOffice} office.`
    : 'Thank you for your report. We are checking it and will post an update here.'

  async function reply() {
    const sure = await ask({ title: 'Post this reply in public?', text: `“${text.trim()}”`, confirm: 'Post reply' })
    if (sure && await action.run(() => requests.reply(report.id, text), 'Reply posted')) setText('')
  }

  async function remove() {
    const values = await ask({
      title: `Delete report ${report.id}?`,
      text: 'Only for spam or test entries. This cannot be undone.',
      fields: [{ key: 'reason', label: 'Why?', required: true }],
      confirm: 'Delete report', danger: true,
      onSubmit: input => requests.removeReport(report.id, input.reason),
    })
    if (values) navigate('/admin/reports', { replace: true })
  }

  return {
    text, setText, note, setNote, contact, busy: action.busy, errors: action.errors, reply, remove,
    useTemplate: () => setText(template),
    update: (changes, message = 'Saved') => action.run(() => requests.updateReport(report.id, changes), message),
    send: () => action.run(() => requests.sendToOffice(report.id), `Sent to the ${report.office} office`),
    addNote: async () => { if (await action.run(() => requests.addNote(report.id, note), 'Note added')) setNote('') },
    reveal: async () => {
      const found = await action.run(() => requests.showContact(report.id), 'Recorded that you opened the contact details')
      if (found) setContact(found)
    },
  }
}
