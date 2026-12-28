// The signed-in person's own details.
import { Field } from '../../shared/Field.jsx'
import { Card, PageHeader } from '../../shared/ui.jsx'
import { useAccount } from './useAccount.js'
import './Account.css'

export default function Account() {
  const account = useAccount()

  return (
    <>
      <PageHeader title="User settings" text="Your name and account details" />
      <Card title="Profile">
        <form className="account-form" onSubmit={account.save} noValidate>
          <Field field={{ key: 'name', label: 'Name', required: true, autoComplete: 'name' }} value={account.name} error={account.error} onChange={account.setName} />
          <button type="submit" className="btn primary" disabled={account.busy || !account.changed}>Save name</button>
        </form>
      </Card>
      <Card title="Account">
        <dl className="account-facts">
          {account.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className="help">An administrator changes these.</p>
      </Card>
    </>
  )
}
