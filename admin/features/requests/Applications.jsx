// Applications come last, with a partner office. Shown as a mock of how they would work.
import { Ellipsis, Plus, Trash2 } from 'lucide-react'
import { useParams } from 'react-router-dom'
import * as requests from '../../core/services/requestService.js'
import * as content from '../../core/services/contentService.js'
import { can } from '../../core/permissions.js'
import DataList from '../../shared/DataList.jsx'
import { useAction, useFeedback, useQuery, useSession } from '../../shared/hooks.js'
import Menu from '../../shared/Menu.jsx'
import { Badge, date, Failure, Loading, PageHeader } from '../../shared/ui.jsx'

const tones = { received: 'info', missing_papers: 'problem', in_process: 'waiting', ready: 'good', declined: 'neutral' }

const workingDays = from => {
  let count = 0
  for (const day = new Date(from); day < new Date(); day.setDate(day.getDate() + 1)) if (day.getDay() % 6) count++
  return count
}

export default function Applications() {
  const { id } = useParams()
  const user = useSession()
  const applications = useQuery(requests.listApplications)
  const services = useQuery(() => (can(user, 'content.view') ? content.list('services') : []))
  const { ask } = useFeedback()
  const action = useAction()
  if (applications.loading || services.loading) return <Loading />
  if (applications.error) return <Failure error={applications.error} />

  const names = (services.data || []).filter(record => record.live && record.stage !== 'archived').map(record => record.live.title)

  const create = () => ask({
    title: 'Record a walk-in application',
    fields: [
      { key: 'applicant', label: 'Applicant', required: true },
      { key: 'service', label: 'Service', type: 'select', options: names, required: true },
      { key: 'legalDays', label: 'Working days allowed', type: 'select', options: ['3', '7', '20'], value: '3' },
    ],
    confirm: 'Record application',
    onSubmit: requests.createApplication,
  })

  const askNote = (item, status, title, label) => ask({
    title, fields: [{ key: 'note', label, type: 'textarea', required: true }], confirm: 'Save',
    onSubmit: values => requests.setApplication(item.id, status, values.note),
  })

  const move = async (item, status) => {
    if (status === 'missing_papers') return askNote(item, status, `Missing papers for ${item.id}`, 'List them, one per line')
    if (status === 'declined') return askNote(item, status, `Decline ${item.id}?`, 'Reason, sent to the applicant')
    return action.run(() => requests.setApplication(item.id, status), `${item.id}: ${requests.APPLICATION_STATUSES[status]}`)
  }

  const remove = item => ask({
    title: `Delete ${item.id}?`, text: 'Only for test entries. This cannot be undone.', danger: true, confirm: 'Delete',
    fields: [{ key: 'reason', label: 'Why?', required: true }],
    onSubmit: values => requests.removeApplication(item.id, values.reason),
  })

  return (
    <>
      <PageHeader title="Applications" text="Working days are counted against the legal limit">
        <button type="button" className="btn primary" onClick={create}><Plus size={18} aria-hidden="true" />Record application</button>
      </PageHeader>
      <p className="banner waiting"><strong>Not open to the public yet.</strong> This needs a partner office, secure sign-in and a privacy check first. Do not enter real people's details here yet; use made-up names.</p>
      <DataList
        key={id || 'all'}
        label="Applications"
        rows={id ? applications.data.filter(item => item.id === id) : applications.data}
        defaultSort="sent:asc"
        tabs={[{ key: 'all', label: 'All' }, ...Object.entries(requests.APPLICATION_STATUSES).map(([key, label]) => ({ key, label, filter: item => item.status === key }))]}
        searchText={item => `${item.id} ${item.service} ${item.applicant}`}
        columns={[
          { key: 'id', label: 'Reference', sort: item => item.id, render: item => <strong>{item.id}</strong> },
          { key: 'service', label: 'Service', sort: item => item.service, render: item => <>{item.service}<span className="help">{item.applicant}</span>{item.missing.length > 0 && <span className="help">Missing: {item.missing.join(', ')}</span>}</> },
          { key: 'sent', label: 'Sent', sort: item => item.submittedAt, render: item => date(item.submittedAt) },
          {
            key: 'days', label: 'Working days', render: item => (['ready', 'declined'].includes(item.status)
              ? 'Done'
              : <Badge tone={workingDays(item.submittedAt) > item.legalDays ? 'problem' : 'info'}>{workingDays(item.submittedAt)} of {item.legalDays}</Badge>),
          },
          { key: 'status', label: 'Status', sort: item => item.status, render: item => <Badge dot tone={tones[item.status]}>{requests.APPLICATION_STATUSES[item.status]}</Badge> },
          {
            key: 'actions', label: '', className: 'row-actions',
            render: item => (
              <>
                <select aria-label={`Change status of ${item.id}`} value="" disabled={action.busy} onChange={event => move(item, event.target.value)}>
                  <option value="">Change status…</option>
                  {Object.entries(requests.APPLICATION_STATUSES).filter(([key]) => key !== item.status).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
                <Menu label={`More actions for ${item.id}`} trigger={<Ellipsis size={18} aria-hidden="true" />} groups={[[{ label: 'Delete', icon: Trash2, danger: true, onSelect: () => remove(item) }]]} />
              </>
            ),
          },
        ]}
        empty={{ title: 'No applications' }}
      />
    </>
  )
}
