// State and actions behind the editor. The view in Editor.jsx only draws it.
import { useEffect, useRef, useState } from 'react'
import { useBlocker, useNavigate, useSearchParams } from 'react-router-dom'
import { emptyData, fieldsFor, validate } from '../../core/contentTypes.js'
import * as content from '../../core/services/contentService.js'
import { useAction, useFeedback } from '../../shared/hooks.js'
import { useRecordActions } from './useRecordActions.js'

const draftStore = {
  read(key) {
    try {
      return JSON.parse(window.localStorage.getItem(key))
    } catch {
      return null
    }
  },
  // The revision tells whether someone else saved after this text was kept.
  write(key, data, revision) {
    try {
      window.localStorage.setItem(key, JSON.stringify({ data, revision, at: Date.now() }))
    } catch {
      // Out of space: the unsaved-changes warning still protects the work.
    }
  },
  clear: key => window.localStorage.removeItem(key),
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// copy: a record to start a new one from.
export function useEditor({ type, record, copy, media, user }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { ask } = useFeedback()
  const action = useAction()
  const actions = useRecordActions()

  const initial = () => (record
    ? structuredClone(record.data)
    : copy
      ? { ...structuredClone(copy.data), title: `${copy.data.title} (copy)`, slug: undefined, seo: undefined, ...(user.office !== 'all' && { office: user.office }) }
      : { ...emptyData(type), office: user.office === 'all' ? '' : user.office, title: params.get('title') || '' })
  const [data, setData] = useState(initial)
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial()))
  const [revision, setRevision] = useState(record?.revision)
  const [lang, setLang] = useState('en')

  const dirty = JSON.stringify(data) !== baseline
  const leaving = useRef(false)
  const latest = useRef(data)
  useEffect(() => { latest.current = data })
  const recoveryKeyFor = id => `bb-admin-recovery-${user.id}-${type}-${id}`
  const recoveryKey = recoveryKeyFor(record?.id || 'new')
  const [recovery, setRecovery] = useState(() => {
    const saved = draftStore.read(recoveryKey)
    return saved && JSON.stringify(saved.data) !== baseline ? saved : null
  })

  const adopt = saved => {
    setData(structuredClone(saved.data))
    setBaseline(JSON.stringify(saved.data))
    setRevision(saved.revision)
  }

  // Someone else saved: take their copy unless there is unsaved work here.
  const newer = Boolean(record && record.revision > revision)
  useEffect(() => {
    if (newer && !dirty) adopt(record)
  }, [newer, dirty, record])

  // Keep unsaved work on this device, so a refresh or lost signal does not lose it.
  useEffect(() => {
    if (!dirty) return
    const keep = () => draftStore.write(recoveryKey, data, revision)
    const warn = event => { keep(); event.preventDefault() }
    const timer = setTimeout(keep, 500)
    window.addEventListener('beforeunload', warn)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('beforeunload', warn)
    }
  }, [data, dirty, recoveryKey, revision])

  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname)

  // Takes over the saved copy, but keeps the fields that were typed in while it was being saved.
  // sent is the text that was given to be saved.
  const finishSave = (saved, sent) => {
    draftStore.clear(recoveryKey)
    setRecovery(null)
    adopt(saved)
    const typed = Object.entries(latest.current).filter(([key, value]) => !same(value, sent[key]))
    if (!typed.length) return
    const next = { ...structuredClone(saved.data), ...Object.fromEntries(typed) }
    setData(next)
    // A new item opens in a fresh editor, which offers this text back.
    if (!record) draftStore.write(recoveryKeyFor(saved.id), next, saved.revision)
  }

  const open = id => {
    leaving.current = true
    navigate(`/admin/${type}/${id}`, { replace: true })
  }

  async function save({ stay = false } = {}) {
    if (record && ['in_review', 'approved', 'scheduled'].includes(record.stage)) {
      const sure = await ask({ title: 'Save and start review again?', text: 'This takes it out of review. A second person has to approve the new text.', confirm: 'Save draft' })
      if (!sure) return null
    }
    const saved = await action.run(
      () => (record ? content.save(record.id, data, { revision }) : content.create(type, data)),
      'Draft saved. It is not public.',
    )
    if (!saved) return null
    finishSave(saved, data)
    if (!record && !stay) open(saved.id)
    return saved
  }

  async function send() {
    const errors = validate(type, data, 'send', media)
    if (Object.keys(errors).length) {
      action.setErrors(errors)
      setLang('en')
      setTimeout(() => document.querySelector('.editor [aria-invalid="true"], .editor .invalid [contenteditable]')?.focus(), 0)
      return
    }
    const current = !record || dirty ? await save({ stay: true }) : record
    if (!current) return
    const sent = await action.run(
      () => content.submit(current.id),
      type === 'alerts' ? 'Sent. A second person has to confirm it before the public sees it.' : 'Sent for review. A second person has to approve it.',
    )
    if (sent) finishSave(sent, current.data)
    if (!record) open(current.id)
  }

  // Runs a shared record action, then shows its result here.
  const perform = async name => {
    if (dirty) {
      const sure = await ask({ title: 'Discard unsaved changes?', text: 'Save your draft first if you want to keep them.', confirm: 'Discard and continue', danger: true })
      if (!sure) return
      adopt(record)
      draftStore.clear(recoveryKey)
    }
    const removes = ['remove', 'confirmDelete'].includes(name)
    if (removes) leaving.current = true
    const result = await actions[name](record)
    if (!result) leaving.current = false
    else if (removes) {
      draftStore.clear(recoveryKey)
      navigate(`/admin/${type}`, { replace: true })
    } else if (result.data) adopt(result)
  }

  // Ctrl+S saves, like any other editor.
  const saveKey = useRef(null)
  useEffect(() => {
    saveKey.current = () => !action.busy && (!record || dirty) && record?.stage !== 'archived' && save()
  })
  useEffect(() => {
    const keys = event => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return
      event.preventDefault()
      if (!document.querySelector('dialog[open]')) saveKey.current()
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [])

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    ask({
      title: 'Leave without saving?',
      text: 'Your last changes are not saved.',
      choices: [
        { value: 'stay', label: 'Keep editing' },
        { value: 'leave', label: 'Leave', tone: 'danger' },
        { value: 'save', label: 'Save draft and leave', tone: 'primary' },
      ],
    }).then(async choice => {
      if (choice === 'leave') {
        draftStore.clear(recoveryKey)
        blocker.proceed()
      } else if (choice === 'save' && await save({ stay: true })) blocker.proceed()
      else blocker.reset()
    })
    // The location too: a second try right after the first can go from blocked to blocked.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Capture the save, blocker and recovery key once per blocked destination to avoid repeated prompts.
  }, [blocker.state, blocker.location?.key])

  const fields = fieldsFor(type)
  const value = field => (lang === 'en' ? data[field.key] : data.i18n?.[lang]?.[field.key] || '')
  const change = (field, next) => {
    setData(current => (lang === 'en'
      ? { ...current, [field.key]: next }
      : { ...current, i18n: { ...current.i18n, [lang]: { ...current.i18n?.[lang], [field.key]: next, checked: false } } }))
    if (action.errors[field.key]) action.setErrors(({ [field.key]: fixed, ...rest }) => rest)
  }
  const setChecked = checked => setData(current => ({ ...current, i18n: { ...current.i18n, [lang]: { ...current.i18n?.[lang], checked } } }))

  return {
    data, fields, value, change, setChecked, lang, setLang, dirty, newer, recovery, busy: action.busy || actions.busy, errors: action.errors,
    save, send,
    actions: Object.fromEntries(Object.keys(actions).filter(name => name !== 'busy').map(name => [name, () => perform(name)])),
    // Going back to the revision it was written on shows the "newer version" choice when someone saved since.
    restoreRecovery: () => {
      setData(recovery.data)
      if (record) setRevision(recovery.revision ?? 0)
      setRecovery(null)
    },
    discardRecovery: () => { draftStore.clear(recoveryKey); setRecovery(null) },
    takeTheirs: () => { adopt(record); draftStore.clear(recoveryKey) },
    keepMine: () => setRevision(record.revision),
  }
}
