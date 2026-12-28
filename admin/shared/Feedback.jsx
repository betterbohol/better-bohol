// Toasts and dialogs for the whole admin. ask() resolves with the form values, or null when cancelled.
import { CircleCheck, TriangleAlert, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Field } from './Field.jsx'
import { FeedbackContext } from './hooks.js'

export default function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [dialog, setDialog] = useState(null)

  const api = useMemo(() => ({
    toast(message, tone = 'good') {
      const id = Math.random()
      setToasts(list => [...list.slice(-2), { id, message, tone }])
      setTimeout(() => setToasts(list => list.filter(item => item.id !== id)), tone === 'problem' ? 9000 : 5000)
    },
    ask: options => new Promise(resolve => setDialog({ options, resolve, id: Math.random() })),
  }), [])

  const close = result => {
    dialog.resolve(result)
    setDialog(null)
  }

  return (
    <FeedbackContext value={api}>
      {children}
      {dialog && <FormDialog key={dialog.id} {...dialog.options} close={close} />}
      {/* Always in the page, so screen readers hear new messages. */}
      <div className="adm toasts" role="status" aria-live="polite">
        {toasts.map(item => (
          <div key={item.id} className={`toast ${item.tone}`}>
            {item.tone === 'problem' ? <TriangleAlert size={18} aria-hidden="true" /> : <CircleCheck size={18} aria-hidden="true" />}
            <span>{item.message}</span>
            <button type="button" className="icon-btn" aria-label="Dismiss" onClick={() => setToasts(list => list.filter(entry => entry.id !== item.id))}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </FeedbackContext>
  )
}

// fields: [{ key, label, type, options, required, value, help }]. onSubmit may throw to keep the dialog open.
function FormDialog({ title, text, fields = [], confirm = 'Save', cancel = 'Cancel', danger, choices, onSubmit, close }) {
  const ref = useRef(null)
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(field => [field.key, field.value ?? (field.type === 'checkbox' ? false : field.type === 'checks' ? [] : '')])))
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { ref.current.showModal() }, [])

  async function submit(event) {
    event.preventDefault()
    const missing = Object.fromEntries(fields.filter(field => field.required && !String(values[field.key]).trim()).map(field => [field.key, `${field.label} is needed.`]))
    setErrors(missing)
    if (Object.keys(missing).length) return
    setBusy(true)
    setFailure('')
    try {
      if (onSubmit) await onSubmit(values)
      close(values)
    } catch (error) {
      setErrors(error.fields || {})
      setFailure(error.message)
      setBusy(false)
    }
  }

  return (
    <dialog ref={ref} className="adm dialog" aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close(null) }}>
      <form onSubmit={submit} noValidate>
        <h2 id="dialog-title">{title}</h2>
        {text && <p>{text}</p>}
        {failure && <p className="banner problem" role="alert">{failure}</p>}
        {fields.map(field => (
          <Field key={field.key} field={field} value={values[field.key]} error={errors[field.key]}
            onChange={value => setValues(current => ({ ...current, [field.key]: value }))} />
        ))}
        <div className="dialog-actions">
          {choices
            ? choices.map(choice => <button key={choice.value} type="button" className={`btn ${choice.tone || ''}`} onClick={() => close(choice.value)}>{choice.label}</button>)
            : (
              <>
                <button type="button" className="btn" onClick={() => close(null)}>{cancel}</button>
                <button type="submit" className={`btn ${danger ? 'danger' : 'primary'}`} disabled={busy}>{busy ? 'Working…' : confirm}</button>
              </>
            )}
        </div>
      </form>
    </dialog>
  )
}
