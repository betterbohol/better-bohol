import { Link, useSearchParams } from 'react-router-dom'
import { getDb } from '../../core/db.js'
import { search } from '../../core/selectors.js'
import DataList from '../../shared/DataList.jsx'
import { useDb, useSession } from '../../shared/hooks.js'
import { PageHeader, Status } from '../../shared/ui.jsx'

export default function SearchResults() {
  useDb()
  const user = useSession()
  const [params] = useSearchParams()
  const query = params.get('query') || ''
  const results = search(getDb(), user, query)

  return (
    <>
      <PageHeader title="Search" text={query ? `${results.length} result${results.length === 1 ? '' : 's'} for “${query}”` : 'Type in the box at the top'} />
      <DataList
        label="Results"
        rows={results}
        rowKey={row => `${row.kind}-${row.id}`}
        columns={[
          { key: 'title', label: 'Result', sort: row => row.title, render: row => <Link className="row-title" to={row.to}>{row.title}</Link> },
          { key: 'kind', label: 'Type', sort: row => row.kind, render: row => row.kind },
          { key: 'status', label: 'Status', render: row => (row.record ? <Status record={row.record} /> : '') },
        ]}
        empty={{ title: query ? 'Nothing found' : 'Search content, reports and people', text: 'Try a shorter word.' }}
      />
    </>
  )
}
