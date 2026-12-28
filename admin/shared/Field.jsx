// One form control, chosen by field.type. Used by the editor, dialogs and settings.
import { useId } from 'react'

const option = item => (typeof item === 'string' ? { value: item, label: item } : item)

export function Field({ field, value, onChange, error, disabled, children }) {
  const id = useId()
  const { type = 'text', label, help, options = [], max } = field
  const described = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  const common = { id, disabled, 'aria-invalid': error ? true : undefined, 'aria-describedby': described, name: field.key }
  const count = max && ['text', 'textarea'].includes(type) ? String(value || '').length : null

  if (type === 'checkbox') {
    return (
      <div className="field">
        <label className="check"><input type="checkbox" {...common} checked={Boolean(value)} onChange={event => onChange(event.target.checked)} /> {label}</label>
        {help && <p className="help" id={`${id}-help`}>{help}</p>}
        {error && <p className="error" id={`${id}-error`}>{error}</p>}
      </div>
    )
  }

  if (type === 'checks') {
    return (
      <fieldset className="field">
        <legend>{label}</legend>
        {options.map(option).map(item => (
          <label className="check" key={item.value}>
            <input type="checkbox" disabled={disabled} checked={value.includes(item.value)}
              onChange={event => onChange(event.target.checked ? [...value, item.value] : value.filter(entry => entry !== item.value))} /> {item.label}
          </label>
        ))}
      </fieldset>
    )
  }

  let control
  if (children) control = children(common)
  else if (type === 'textarea') control = <textarea {...common} rows={field.rows || 3} value={value || ''} onChange={event => onChange(event.target.value)} />
  else if (type === 'list') control = <textarea {...common} rows={4} value={(value || []).join('\n')} onChange={event => onChange(event.target.value.split('\n'))} />
  else if (type === 'tags') control = <input {...common} type="text" value={(value || []).join(',')} onChange={event => onChange(event.target.value.split(','))} />
  else if (type === 'select') {
    control = (
      <select {...common} value={value || ''} onChange={event => onChange(event.target.value)}>
        <option value="">Choose…</option>
        {options.map(option).map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
    )
  } else if (type === 'file') {
    control = (
      <div className="file-field">
        <input {...common} type="file" onChange={event => onChange(event.target.files[0]?.name || '')} />
        {value && <span className="help">Chosen: {value}</span>}
      </div>
    )
  } else {
    const inputType = { datetime: 'datetime-local', number: 'number' }[type] || type
    // Stored times are ISO; the control wants local time without a zone.
    const shown = type === 'datetime' && value ? toLocal(value) : value ?? ''
    control = <input {...common} type={inputType} min={type === 'number' ? 0 : undefined} value={shown} onChange={event => onChange(event.target.value)} autoComplete={field.autoComplete || 'off'} />
  }

  return (
    <div className="field">
      <label htmlFor={id}>{label}{(field.required || field.requiredToSend) && <span className="required"> (required)</span>}</label>
      {control}
      {help && <p className="help" id={`${id}-help`}>{help}</p>}
      {count !== null && <p className={`help ${count > max ? 'error' : ''}`}>{count} of {max} characters</p>}
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

export function toLocal(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
