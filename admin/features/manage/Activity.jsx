import { Download } from 'lucide-react'
import { listActivity } from '../../core/services/siteService.js'
import DataList from '../../shared/DataList.jsx'
import { useQuery } from '../../shared/hooks.js'
import { dateTime, Failure, Loading, PageHeader } from '../../shared/ui.jsx'

// Cells starting with = + - @ are prefixed, so a spreadsheet does not run them.
const cell = value => `"${String(value).replace(/^([=+\-@])/, '\'$1').replaceAll('"', '""')}"`

function download(rows) {
  const lines = [['When', 'Who', 'Action', 'Item', 'Detail'], ...rows.map(row => [row.at, row.userName, row.action, row.target, row.detail])]
  const url = URL.createObjectURL(new Blob([lines.map(line => line.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'activity-log-sample.csv'
  link.click()
  URL.revokeObjectURL(url)
}

export default function Activity() {
  const activity = useQuery(listActivity)
  if (activity.loading) return <Loading />
  if (activity.error) return <Failure error={activity.error} />
  const people = [...new Set(activity.data.map(row => row.userName))].sort()

  return (
    <>
      <PageHeader title="Activity log" text="Who did what. Entries cannot be edited here.">
        <button type="button" className="btn" onClick={() => download(activity.data)}><Download size={18} aria-hidden="true" />Download CSV</button>
      </PageHeader>
      <DataList
        label="Activity"
        rows={activity.data}
        pageSize={20}
        defaultSort="at:desc"
        searchText={row => `${row.userName} ${row.action} ${row.target} ${row.detail}`}
        filters={[{ key: 'who', label: 'Person', options: people, match: (row, value) => row.userName === value }]}
        columns={[
          { key: 'at', label: 'When', sort: row => row.at, render: row => dateTime(row.at) },
          { key: 'who', label: 'Who', sort: row => row.userName, render: row => row.userName },
          { key: 'action', label: 'Action', sort: row => row.action, render: row => row.action },
          { key: 'target', label: 'Item', render: row => <>{row.target}{row.detail && <span className="help">{row.detail}</span>}</> },
        ]}
        empty={{ title: 'Nothing recorded yet' }}
      />
    </>
  )
}
