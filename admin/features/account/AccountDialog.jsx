// The signed-in person's own details, over the page they were on.
import { useEffect, useRef } from 'react'
import { Field } from '../../shared/Field.jsx'
import { useAccount } from './useAccount.js'
import './AccountDialog.css'

export default function AccountDialog({ close }) {
  const ref = useRef(null)
  const account = useAccount(() => ref.current.close())
  useEffect(() => { ref.current.showModal() }, [])

  return (
    <dialog ref={ref} className="adm dialog account-dialog" aria-labelledby="account-title" onClose={close}>
      <form onSubmit={account.save} noValidate>
        <h2 id="account-title">User settings</h2>
        <Field field={{ key: 'name', label: 'Name', required: true, autoComplete: 'name' }} value={account.name} error={account.error} onChange={account.setName} />
        <dl className="account-facts">
          {account.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className="help">An administrator changes your email, role and office.</p>
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={() => ref.current.close()}>Cancel</button>
          <button type="submit" className="btn primary" disabled={account.busy || !account.changed}>Save name</button>
        </div>
      </form>
    </dialog>
  )
}
