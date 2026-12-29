import { useState } from 'react'
import { TYPES } from '../../core/contentTypes.js'
import { getDb, reset } from '../../core/db.js'
import * as site from '../../core/services/siteService.js'
import { Field } from '../../shared/Field.jsx'
import { useAction, useFeedback, useQuery } from '../../shared/hooks.js'
import { Card, Failure, Loading, PageHeader } from '../../shared/ui.jsx'
import './manage.css'

export default function Settings() {
  const settings = useQuery(site.getSettings)
  if (settings.loading) return <Loading />
  if (settings.error) return <Failure error={settings.error} />
  return <Form initial={settings.data} />
}

function Form({ initial }) {
  const [values, setValues] = useState(initial)
  const action = useAction()
  const { ask } = useFeedback()
  const home = key => value => setValues(current => ({ ...current, homepage: { ...current.homepage, [key]: value } }))
  const publicItems = getDb().records.filter(record => record.live && record.stage !== 'archived' && record.type !== 'alerts')
  const modules = { ...Object.fromEntries(Object.entries(TYPES).map(([key, info]) => [key, info.label])), reports: 'Public reports', applications: 'Applications' }
  const dirty = JSON.stringify(values) !== JSON.stringify(initial)

  async function save(event) {
    event.preventDefault()
    const clean = { ...values, homepage: { ...values.homepage, links: values.homepage.links.map(line => line.trim()).filter(Boolean) } }
    const saved = await action.run(() => site.saveSettings(clean), 'Settings saved')
    if (saved) setValues(clean)
  }

  async function wipe() {
    const sure = await ask({ title: 'Reset all sample data?', text: 'Everything you added or changed in this browser is removed.', confirm: 'Reset data', danger: true })
    if (!sure) return
    reset()
    setValues(structuredClone(getDb().settings))
    action.setErrors({})
  }

  return (
    <>
      <PageHeader title="Settings" text="Homepage, modules and how long private data is kept" />
      <form onSubmit={save} noValidate>
        <Card title="Homepage">
          <Field field={{ key: 'overview', label: 'One line about the site' }} value={values.homepage.overview} error={action.errors.overview} onChange={home('overview')} />
          <Field field={{ key: 'featured', label: 'Featured on the homepage', type: 'checks', options: publicItems.map(record => ({ value: record.id, label: `${record.live.title} (${TYPES[record.type].label})` })) }} value={values.homepage.featured} onChange={home('featured')} />
          <Field field={{ key: 'links', label: 'Important links', type: 'list', help: 'One per line, as Name | https://address' }} value={values.homepage.links} error={action.errors.links} onChange={home('links')} />
        </Card>
        <Card title="Modules">
          <p className="help">A module that is off is hidden from the menu and the public preview. Its content is kept.</p>
          {Object.entries(modules).map(([key, label]) => (
            <Field key={key} field={{ key, type: 'checkbox', label }} value={values.modules[key]} onChange={on => setValues(current => ({ ...current, modules: { ...current.modules, [key]: on } }))} />
          ))}
        </Card>
        <Card title="Keeping private data">
          <Field field={{ key: 'reports', label: 'Contact details on reports', type: 'select', options: ['6 months after closing', '1 year after closing', '2 years after closing'] }} value={values.retention.reports} onChange={value => setValues(current => ({ ...current, retention: { ...current.retention, reports: value } }))} />
          <Field field={{ key: 'staff', label: 'Staff accounts', type: 'select', options: ['6 months after leaving', '1 year after leaving'] }} value={values.retention.staff} onChange={value => setValues(current => ({ ...current, retention: { ...current.retention, staff: value } }))} />
        </Card>
        <Card title="Rules that cannot be switched off">
          <ul>
            <li>Alerts and new administrator access need two people.</li>
            <li>Nobody approves their own work.</li>
            <li>Every staff account uses two-step sign-in.</li>
          </ul>
        </Card>
        <div className="actions">
          <button type="submit" className="btn primary" disabled={action.busy || !dirty}>Save settings</button>
          <button type="button" className="btn danger" onClick={wipe}>Reset sample data</button>
        </div>
      </form>
    </>
  )
}
