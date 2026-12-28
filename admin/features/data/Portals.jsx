import { CirclePause, Ellipsis, Pencil, Plus, Trash2 } from 'lucide-react'
import { TOWNS } from '../../core/constants.js'
import * as site from '../../core/services/siteService.js'
import DataList from '../../shared/DataList.jsx'
import { useAction, useFeedback, useQuery } from '../../shared/hooks.js'
import Menu from '../../shared/Menu.jsx'
import { Badge, date, Failure, Loading, PageHeader } from '../../shared/ui.jsx'

const states = { requested: ['waiting', 'Requested'], live: ['good', 'Live'], paused: ['neutral', 'Paused'] }

export default function Portals() {
  const portals = useQuery(site.listPortals)
  const { ask } = useFeedback()
  const action = useAction()
  if (portals.loading) return <Loading />
  if (portals.error) return <Failure error={portals.error} />

  const edit = item => ask({
    title: item ? `Edit the ${item.town} portal` : 'Record a portal request',
    fields: [
      { key: 'town', label: 'Town', type: 'select', options: TOWNS, required: true, value: item?.town },
      { key: 'subdomain', label: 'Address name, before .betterbohol.org', required: true, value: item?.subdomain },
      { key: 'kind', label: 'Who runs it', type: 'select', options: [{ value: 'official', label: 'Official' }, { value: 'community', label: 'Community' }], value: item?.kind || 'community' },
      { key: 'contact', label: 'Contact person', required: true, value: item?.contact },
      { key: 'reviewOn', label: 'Review date', type: 'date', required: true, value: item?.reviewOn },
      { key: 'contactChecked', label: 'Contact confirmed through a channel we found ourselves', type: 'checkbox', value: item?.contactChecked },
      { key: 'saysWhoRuns', label: 'The site says who runs it', type: 'checkbox', value: item?.saysWhoRuns },
    ],
    confirm: 'Save',
    onSubmit: values => site.savePortal({ ...values, id: item?.id }),
  })

  async function remove(item) {
    const sure = await ask({ title: `Remove the ${item.town} portal?`, text: 'The address stops working. This cannot be undone.', confirm: 'Remove', danger: true })
    if (sure) await action.run(() => site.removePortal(item.id), 'Portal removed')
  }

  return (
    <>
      <PageHeader title="Town portals" text="A portal goes live only after its contact is confirmed and it says who runs it">
        <button type="button" className="btn primary" onClick={() => edit()}><Plus size={18} aria-hidden="true" />Record request</button>
      </PageHeader>
      <DataList
        label="Town portals"
        rows={portals.data}
        searchText={item => `${item.town} ${item.subdomain}`}
        tabs={[{ key: 'all', label: 'All' }, ...Object.entries(states).map(([key, [, label]]) => ({ key, label, filter: item => item.status === key }))]}
        columns={[
          { key: 'town', label: 'Town', sort: item => item.town, render: item => <><strong>{item.town}</strong><span className="help">{item.subdomain}.betterbohol.org</span></> },
          { key: 'kind', label: 'Run by', sort: item => item.kind, render: item => (item.kind === 'official' ? 'Official' : 'Community') },
          { key: 'checks', label: 'Checks', render: item => <>{item.contactChecked ? 'Contact confirmed' : 'Contact not confirmed'}<span className="help">{item.saysWhoRuns ? 'Says who runs it' : 'Does not say who runs it'}</span></> },
          { key: 'review', label: 'Review by', sort: item => item.reviewOn, render: item => date(item.reviewOn) },
          { key: 'status', label: 'Status', sort: item => item.status, render: item => <Badge dot tone={states[item.status][0]}>{states[item.status][1]}</Badge> },
          {
            key: 'actions', label: '', className: 'row-actions',
            render: item => {
              const ready = item.contactChecked && item.saysWhoRuns
              return (
                <>
                  {item.status !== 'live' && ready
                    ? <button type="button" className="btn" disabled={action.busy} onClick={() => action.run(() => site.setPortalStatus(item.id, 'live'), `${item.town} portal is live`)}>Approve<span className="visually-hidden"> {item.town}</span></button>
                    : <button type="button" className="btn" onClick={() => edit(item)}><Pencil size={14} aria-hidden="true" />{ready ? 'Edit' : 'Finish checks'}<span className="visually-hidden"> for {item.town}</span></button>}
                  <Menu label={`More actions for ${item.town}`} trigger={<Ellipsis size={18} aria-hidden="true" />} groups={[
                    [
                      { label: 'Edit', icon: Pencil, onSelect: () => edit(item) },
                      item.status === 'live' && { label: 'Pause', icon: CirclePause, onSelect: () => action.run(() => site.setPortalStatus(item.id, 'paused'), 'Portal paused') },
                    ],
                    [{ label: 'Remove', icon: Trash2, danger: true, onSelect: () => remove(item) }],
                  ]} />
                </>
              )
            },
          },
        ]}
        empty={{ title: 'No portals' }}
      />
    </>
  )
}
