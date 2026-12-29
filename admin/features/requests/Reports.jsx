import { Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { OFFICES, TOWNS } from '../../core/constants.js'
import { dueDays, dueLabel } from '../../core/selectors.js'
import * as requests from '../../core/services/requestService.js'
import DataList from '../../shared/DataList.jsx'
import { useFeedback, useQuery } from '../../shared/hooks.js'
import { Badge, Failure, Loading, PageHeader } from '../../shared/ui.jsx'

export const open = report => ['new', 'in_progress'].includes(report.status)

export function DueBadge({ report }) {
  if (!open(report)) return <Badge tone="neutral">{requests.REPORT_STATUSES[report.status]}</Badge>
  const days = dueDays(report.dueAt, Date.now())
  return <Badge tone={days < 0 ? 'problem' : days === 0 ? 'waiting' : 'info'}>{dueLabel(days)}</Badge>
}

export default function Reports() {
  const reports = useQuery(requests.listReports)
  const { ask } = useFeedback()
  const navigate = useNavigate()
  if (reports.loading) return <Loading />
  if (reports.error) return <Failure error={reports.error} />

  async function create() {
    let created
    const values = await ask({
      title: 'Record a report',
      text: 'For a report made in person or by phone.',
      fields: [
        { key: 'title', label: 'What is the problem?', required: true },
        { key: 'details', label: 'Where is it, and what did they see?', type: 'textarea', required: true },
        { key: 'category', label: 'Category', type: 'select', options: requests.REPORT_CATEGORIES },
        { key: 'office', label: 'Office', type: 'select', options: OFFICES },
        { key: 'town', label: 'Town', type: 'select', options: TOWNS },
        { key: 'name', label: 'Their name (optional)' },
        { key: 'phone', label: 'Their phone (optional, kept private)' },
      ],
      confirm: 'Record report',
      onSubmit: async input => { created = await requests.createReport(input) },
    })
    if (values) navigate(`/admin/reports/${created.id}`)
  }

  return (
    <>
      <PageHeader title="Reports" text="Work the oldest first">
        <button type="button" className="btn primary" onClick={create}><Plus size={18} aria-hidden="true" />Record a report</button>
      </PageHeader>
      <p className="banner waiting"><strong>Prototype only.</strong> Do not enter real people's details here yet; use made-up names and numbers.</p>
      <DataList
        label="Reports"
        rows={reports.data}
        defaultSort="due:asc"
        tabs={[
          { key: 'open', label: 'To answer', filter: open },
          { key: 'late', label: 'Late', filter: report => open(report) && dueDays(report.dueAt, Date.now()) < 0 },
          ...Object.entries(requests.REPORT_STATUSES).map(([key, label]) => ({ key, label, filter: report => report.status === key })),
          { key: 'all', label: 'All' },
        ]}
        searchText={report => `${report.id} ${report.title} ${report.town}`}
        filters={[{ key: 'office', label: 'Office', options: OFFICES, match: (report, value) => report.office === value }]}
        columns={[
          { key: 'title', label: 'Report', sort: report => report.id, render: report => <Link className="row-title" to={`/admin/reports/${report.id}`}>{report.id} {report.title}</Link> },
          { key: 'town', label: 'Town', sort: report => report.town, render: report => report.town },
          { key: 'office', label: 'Office', sort: report => report.office, render: report => report.office },
          { key: 'status', label: 'Status', sort: report => report.status, render: report => requests.REPORT_STATUSES[report.status] },
          { key: 'due', label: 'Due', sort: report => report.dueAt, render: report => <DueBadge report={report} /> },
        ]}
        empty={{ title: 'No reports here' }}
      />
    </>
  )
}
