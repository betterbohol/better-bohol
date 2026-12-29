// Lists across every content type: everything, what is waiting for a second person, and the archive.
import { Link } from 'react-router-dom'
import { ARCHIVE_REASONS } from '../../core/constants.js'
import { TYPES } from '../../core/contentTypes.js'
import { can, inScope } from '../../core/permissions.js'
import * as content from '../../core/services/contentService.js'
import { publicView, recheckDue } from '../../core/workflow.js'
import DataList from '../../shared/DataList.jsx'
import { useAction, useQuery, useSession } from '../../shared/hooks.js'
import { Badge, date, dateTime, Failure, Loading, PageHeader, Status } from '../../shared/ui.jsx'

const typeOptions = Object.entries(TYPES).map(([value, info]) => ({ value, label: info.label }))
const typeFilter = { key: 'type', label: 'Type', options: typeOptions, match: (record, value) => record.type === value }

const titleColumn = {
  key: 'title', label: 'Item', sort: record => record.data.title,
  render: record => <Link className="row-title" to={`/admin/${record.type}/${record.id}`}>{record.data.title}</Link>,
}
const typeColumn = { key: 'type', label: 'Type', sort: record => record.type, render: record => TYPES[record.type].label }

// The numbers on Home open these views, so the totals match.
export function AllContent() {
  const user = useSession()
  const records = useQuery(() => content.list())
  if (records.loading) return <Loading />
  if (records.error) return <Failure error={records.error} />
  return (
    <>
      <PageHeader title="All content" text="Every type except alerts" />
      <DataList
        label="Content"
        rows={records.data.filter(record => record.type !== 'alerts' && record.stage !== 'archived' && inScope(user, record))}
        defaultSort="updated:desc"
        filters={[typeFilter]}
        tabs={[
          { key: 'all', label: 'All' },
          { key: 'published', label: 'Public', filter: record => Boolean(record.live) },
          { key: 'draft', label: 'Drafts', filter: record => record.stage === 'draft' },
          { key: 'recheck', label: 'To recheck', filter: record => recheckDue(record)?.days <= 14 },
        ]}
        searchText={record => record.data.title}
        columns={[
          titleColumn, typeColumn,
          { key: 'office', label: 'Office', sort: record => record.office, render: record => record.office },
          { key: 'status', label: 'Status', sort: record => record.stage, render: record => <Status record={record} /> },
          { key: 'updated', label: 'Updated', sort: record => record.updatedAt, render: record => date(record.updatedAt) },
        ]}
      />
    </>
  )
}

export function ReviewQueue() {
  const user = useSession()
  const records = useQuery(() => content.list())
  if (records.loading) return <Loading />
  if (records.error) return <Failure error={records.error} />
  return (
    <>
      <PageHeader title="Review queue" text="Waiting for a second person, or approved and waiting to be published" />
      <DataList
        label="Review queue"
        rows={records.data.filter(record => ['in_review', 'approved', 'scheduled'].includes(record.stage) && inScope(user, record))}
        defaultSort="sent:asc"
        filters={[typeFilter]}
        tabs={[
          { key: 'all', label: 'All' },
          { key: 'in_review', label: 'Waiting for a check', filter: record => record.stage === 'in_review' },
          { key: 'ready', label: 'Approved and scheduled', filter: record => record.stage !== 'in_review' },
        ]}
        searchText={record => record.data.title}
        columns={[
          titleColumn, typeColumn,
          { key: 'status', label: 'Status', sort: record => record.stage, render: record => <Status record={record} /> },
          { key: 'sent', label: 'Sent', sort: record => record.submittedAt, render: record => (record.stage === 'scheduled' ? `Publishes ${dateTime(record.publishAt)}` : dateTime(record.submittedAt || record.updatedAt)) },
          {
            key: 'actions', label: '', className: 'row-actions',
            render: record => (
              <Link className="btn" to={`/admin/${record.type}/${record.id}${record.stage === 'in_review' ? '/review' : ''}`}>
                {record.stage === 'in_review' ? 'Review' : 'Open'}<span className="visually-hidden"> {record.data.title}</span>
              </Link>
            ),
          },
        ]}
        empty={{ title: 'Nothing is waiting', text: 'Items sent for review appear here.' }}
      />
    </>
  )
}

export function Archive() {
  const user = useSession()
  const action = useAction()
  const records = useQuery(() => content.list())
  if (records.loading) return <Loading />
  if (records.error) return <Failure error={records.error} />

  const seen = record => {
    const view = publicView(record)
    if (!view) return <Badge tone="problem">No</Badge>
    return view.redirect ? <Badge tone="info">Sends to new page</Badge> : <Badge tone="good">Yes, marked as old</Badge>
  }

  return (
    <>
      <PageHeader title="Archive" text="Old content, kept and still searchable. Events and alerts arrive here when they end, and news after 1 year." />
      <DataList
        label="Archived items"
        rows={records.data.filter(record => record.stage === 'archived')}
        defaultSort="archived:desc"
        filters={[typeFilter]}
        searchText={record => record.data.title}
        columns={[
          titleColumn, typeColumn,
          { key: 'archived', label: 'Archived', sort: record => record.archive.at, render: record => date(record.archive.at) },
          { key: 'why', label: 'Why', sort: record => record.archive.reason, render: record => ARCHIVE_REASONS[record.archive.reason] },
          { key: 'seen', label: 'Public can see it', render: seen },
          {
            key: 'actions', label: '', className: 'row-actions',
            render: record => can(user, 'content.publish', record) && (
              <button type="button" className="btn" disabled={action.busy} onClick={() => action.run(() => content.restore(record.id), 'Restored as a draft')}>
                Restore<span className="visually-hidden"> {record.data.title}</span>
              </button>
            ),
          },
        ]}
        empty={{ title: 'The archive is empty' }}
      />
    </>
  )
}
