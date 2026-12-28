// The one list for every content type.
import { Ellipsis, Pencil, Plus } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { OFFICES } from '../../core/constants.js'
import { TYPES } from '../../core/contentTypes.js'
import { can, touchedBy, whoCan } from '../../core/permissions.js'
import * as content from '../../core/services/contentService.js'
import { recheckDue, statusOf } from '../../core/workflow.js'
import DataList from '../../shared/DataList.jsx'
import { useQuery, useSession } from '../../shared/hooks.js'
import Menu from '../../shared/Menu.jsx'
import { Badge, date, Failure, Loading, PageHeader, Status } from '../../shared/ui.jsx'
import { useRecordActions, useRecordMenu } from './useRecordActions.js'

const tabsFor = type => [
  { key: 'active', label: 'All', filter: record => record.stage !== 'archived' },
  { key: 'draft', label: 'Drafts', filter: record => record.stage === 'draft' },
  { key: 'review', label: type === 'alerts' ? 'Waiting for confirmation' : 'In review', filter: record => record.stage === 'in_review' },
  ...(type === 'alerts' ? [] : [{ key: 'ready', label: 'Approved and scheduled', filter: record => ['approved', 'scheduled'].includes(record.stage) }]),
  { key: 'published', label: type === 'alerts' ? 'Live' : 'Public', filter: record => Boolean(record.live) && record.stage !== 'archived' },
  { key: 'archived', label: 'Archived', filter: record => record.stage === 'archived' },
]

export default function ContentList() {
  const { type } = useParams()
  return <List key={type} type={type} />
}

function List({ type }) {
  const info = TYPES[type]
  const user = useSession()
  const records = useQuery(() => content.list(type), [type])
  const actions = useRecordActions()
  const menu = useRecordMenu()
  const createAbility = type === 'alerts' ? 'alert.manage' : 'content.create'
  const mayCreate = can(user, createAbility)
  const category = info.fields.find(field => field.key === 'category')

  const columns = [
    {
      key: 'title', label: info.singular.replace(/^./, letter => letter.toUpperCase()), sort: record => record.data.title,
      render: record => (
        <>
          <Link className="row-title" to={`/admin/${type}/${record.id}`}>{record.data.title}</Link>
          <span className="help">{[record.data.category || record.data.kind, record.office].filter(Boolean).join(', ')}</span>
          {recheckDue(record)?.days <= 14 && <Badge tone="waiting">Check the source</Badge>}
          {type === 'services' && !record.data.sourceUrl && <span className="help">No source link, so it cannot be published</span>}
        </>
      ),
    },
    { key: 'status', label: 'Status', sort: record => statusOf(record).label, render: record => <Status record={record} /> },
    { key: 'updated', label: 'Last saved', sort: record => record.updatedAt, render: record => <>{date(record.updatedAt)}<span className="help">by {record.versions.at(-1).by}</span></> },
    {
      key: 'actions', label: '', className: 'row-actions',
      render: record => {
        const review = record.stage === 'in_review' && !touchedBy(record, user) && can(user, type === 'alerts' ? 'alert.manage' : 'content.review', record)
        const edit = can(user, 'content.edit', record) && record.stage !== 'archived'
        const { title } = record.data
        return (
          <>
            <Link className="btn" to={`/admin/${type}/${record.id}${review ? '/review' : ''}`}>
              {!review && edit && <Pencil size={14} aria-hidden="true" />}{review ? 'Review' : edit ? 'Edit' : 'Open'}<span className="visually-hidden"> {title}</span>
            </Link>
            <Menu label={`More actions for ${title}`} trigger={<Ellipsis size={18} aria-hidden="true" />} groups={menu(record, actions)} />
          </>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader title={info.label} text={info.about}>
        {mayCreate
          ? <Link className="btn primary" to={`/admin/${type}/new`}><Plus size={18} aria-hidden="true" />{info.newLabel}</Link>
          : <span className="help">Adding one needs {whoCan(createAbility)}.</span>}
      </PageHeader>
      {records.loading ? <Loading /> : records.error ? <Failure error={records.error} /> : (
        <DataList
          label={info.label}
          rows={records.data}
          columns={columns}
          defaultSort="updated:desc"
          tabs={tabsFor(type)}
          searchText={record => `${record.data.title} ${record.data.summary} ${(record.data.tags || []).join(' ')}`}
          filters={[
            { key: 'office', label: 'Office', options: OFFICES, match: (record, value) => record.office === value },
            ...(category ? [{ key: 'category', label: 'Category', options: category.options, match: (record, value) => record.data.category === value }] : []),
          ]}
          empty={{ title: `No ${info.label.toLowerCase()} here`, text: 'New ones will appear here.', children: mayCreate && <Link className="btn primary" to={`/admin/${type}/new`}>{info.newLabel}</Link> }}
        />
      )}
    </>
  )
}
