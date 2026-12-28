import { Ellipsis, Pencil, Plus, Power, RefreshCw, Trash2 } from 'lucide-react'
import * as site from '../../core/services/siteService.js'
import DataList from '../../shared/DataList.jsx'
import { Field } from '../../shared/Field.jsx'
import { useAction, useFeedback, useQuery } from '../../shared/hooks.js'
import Menu from '../../shared/Menu.jsx'
import { Badge, Card, dateTime, Failure, Loading, PageHeader } from '../../shared/ui.jsx'

const states = {
  ok: ['good', 'Working'], attention: ['waiting', 'Needs a person'], failed: ['problem', 'Failed'], off: ['neutral', 'Off'],
}

export default function Connections() {
  const query = useQuery(site.listConnections)
  const { ask } = useFeedback()
  const action = useAction()
  if (query.loading) return <Loading />
  if (query.error) return <Failure error={query.error} />
  const { connections, matches } = query.data
  const waiting = matches.filter(match => !match.resolved)

  const edit = item => ask({
    title: item ? `Edit ${item.name}` : 'Add a source',
    fields: [
      { key: 'name', label: 'Name', required: true, value: item?.name },
      { key: 'url', label: 'Address of the data', type: 'url', required: true, value: item?.url },
      { key: 'purpose', label: 'What it is used for', required: true, value: item?.purpose },
    ],
    confirm: 'Save source',
    onSubmit: values => site.saveConnection({ ...values, id: item?.id }),
  })

  async function remove(item) {
    const sure = await ask({ title: `Remove ${item.name}?`, text: 'Data already copied from it is no longer updated.', confirm: 'Remove', danger: true })
    if (sure) await action.run(() => site.removeConnection(item.id), 'Source removed')
  }

  return (
    <>
      <PageHeader title="Connections" text="Outside data is checked before it shows. If a source fails, the last good copy stays.">
        <button type="button" className="btn primary" onClick={() => edit()}><Plus size={18} aria-hidden="true" />Add source</button>
      </PageHeader>

      {waiting.length > 0 && (
        <Card title="Places a person has to match">
          {waiting.map(match => (
            <Field
              key={match.id}
              field={{ key: match.id, label: match.text, type: 'select', options: match.options, help: 'Choose the town. It is saved at once.' }}
              value=""
              disabled={action.busy}
              onChange={town => town && action.run(() => site.resolveMatch(match.id, town), `Matched to ${town}`)}
            />
          ))}
        </Card>
      )}

      <DataList
        label="Sources"
        rows={connections}
        searchText={item => `${item.name} ${item.purpose}`}
        columns={[
          { key: 'name', label: 'Source', sort: item => item.name, render: item => <><strong>{item.name}</strong><span className="help">{item.purpose}</span>{item.message && <span className="help">{item.message}</span>}</> },
          { key: 'status', label: 'Status', sort: item => item.status, render: item => <Badge dot tone={states[item.status][0]}>{states[item.status][1]}</Badge> },
          { key: 'records', label: 'Records', sort: item => item.records, render: item => item.records },
          { key: 'good', label: 'Last good copy', sort: item => item.lastGoodAt, render: item => dateTime(item.lastGoodAt) },
          {
            key: 'actions', label: '', className: 'row-actions',
            render: item => (
              <>
                <button type="button" className="btn" disabled={action.busy || !item.enabled} onClick={() => action.run(() => site.runConnection(item.id), 'Fetched')}><RefreshCw size={14} aria-hidden="true" />Run now<span className="visually-hidden"> {item.name}</span></button>
                <Menu label={`More actions for ${item.name}`} trigger={<Ellipsis size={18} aria-hidden="true" />} groups={[
                  [
                    { label: 'Edit', icon: Pencil, onSelect: () => edit(item) },
                    { label: item.enabled ? 'Turn off' : 'Turn on', icon: Power, onSelect: () => action.run(() => site.toggleConnection(item.id), item.enabled ? 'Turned off' : 'Turned on') },
                  ],
                  [{ label: 'Remove', icon: Trash2, danger: true, onSelect: () => remove(item) }],
                ]} />
              </>
            ),
          },
        ]}
        empty={{ title: 'No sources' }}
      />
    </>
  )
}
