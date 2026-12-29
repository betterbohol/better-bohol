import { useState } from 'react'
import { getDb } from '../../core/db.js'
import * as site from '../../core/services/siteService.js'
import { useAction, useFeedback } from '../../shared/hooks.js'

// The role and office come from Settings.
const blank = () => {
  const { role, office } = getDb().settings.people
  return { name: '', email: '', role, office, duties: [], custom: {} }
}

export function useUsers() {
  const { ask } = useFeedback()
  const action = useAction()
  const [form, setForm] = useState(null)

  async function save(event) {
    event.preventDefault()
    const saved = await action.run(() => (form.id ? site.setAccess(form.id, form) : site.invite(form)))
    if (!saved) return
    await action.run(async () => true, saved.pending
      ? 'Saved. A second Super Admin has to confirm the new access.'
      : form.id ? 'Access saved' : 'Added. No email is sent yet.')
    setForm(null)
  }

  async function remove(person) {
    const sure = await ask({ title: `Remove ${person.name}?`, text: 'They can no longer sign in. Their past work and log entries stay.', confirm: 'Remove person', danger: true })
    if (sure) await action.run(() => site.removeUser(person.id), 'Person removed')
  }

  async function pause(person) {
    const paused = person.status === 'paused'
    if (!paused) {
      const sure = await ask({ title: `Pause ${person.name}’s account?`, text: 'They are signed out and cannot sign in until it is resumed.', confirm: 'Pause account', danger: true })
      if (!sure) return
    }
    await action.run(() => site.setStatus(person.id, paused ? 'active' : 'paused'), paused ? 'Account resumed' : 'Account paused')
  }

  return {
    form, save, remove, pause, busy: action.busy, errors: action.errors,
    open: person => {
      action.setErrors({})
      // A waiting change is shown as it was asked for.
      setForm(person ? structuredClone({ ...person, ...(person.pending || {}) }) : blank())
      window.scrollTo(0, 0)
    },
    // Somebody with an account in Clerk: only their access is missing.
    give: ({ name, email }) => {
      action.setErrors({})
      setForm({ ...blank(), name, email })
      window.scrollTo(0, 0)
    },
    close: () => setForm(null),
    set: key => value => setForm(current => ({ ...current, [key]: value })),
    // choice: '' follows the role, 'allow' or 'block' overrides it.
    setPermission: (key, choice) => setForm(current => {
      const custom = { ...current.custom }
      if (choice) custom[key] = choice === 'allow'
      else delete custom[key]
      return { ...current, custom }
    }),
    confirm: (person, accept) => action.run(() => site.confirmAccess(person.id, accept), accept ? 'New access confirmed' : 'Request rejected'),
  }
}
