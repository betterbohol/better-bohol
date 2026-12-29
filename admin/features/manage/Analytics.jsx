// Counts only, worked out from the sample records. Searches and feedback are sample figures.
import { Link } from 'react-router-dom'
import { TYPES } from '../../core/contentTypes.js'
import { getDb } from '../../core/db.js'
import { can } from '../../core/permissions.js'
import { healthFor } from '../../core/selectors.js'
import { useDb, useSession } from '../../shared/hooks.js'
import { Card, PageHeader } from '../../shared/ui.jsx'
import './manage.css'

export function Health({ rows }) {
  return (
    <ul className="bars">
      {rows.map(row => (
        <li key={row.label}>
          <div><span>{row.label}</span><strong>{row.whole ? `${row.part} of ${row.whole}` : 'None yet'}</strong></div>
          <progress max={row.whole || 1} value={row.part} aria-label={row.label} />
        </li>
      ))}
    </ul>
  )
}

export default function Analytics() {
  useDb()
  const user = useSession()
  const db = getDb()
  const answered = db.feedback.yes + db.feedback.no

  return (
    <>
      <PageHeader title="Analytics" text="What people still need. Counts only, no tracking of people." />
      <div className="split">
        <div>
          <Card title="Searches with no result (sample figures)">
            <ul className="rows">
              {db.searches.map(item => (
                <li key={item.term}>
                  <span><strong>{item.term}</strong>, {item.count} searches</span>
                  {can(user, 'content.create') && <Link className="btn" to={`/admin/services/new?title=${encodeURIComponent(item.term)}`}>Create a page<span className="visually-hidden"> for {item.term}</span></Link>}
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Content by type">
            <table>
              <thead><tr><th scope="col">Type</th><th scope="col">Public</th><th scope="col">Not public</th><th scope="col">Archived</th></tr></thead>
              <tbody>
                {Object.entries(TYPES).map(([type, info]) => {
                  const all = db.records.filter(record => record.type === type)
                  const archived = all.filter(record => record.stage === 'archived').length
                  const live = all.filter(record => record.live && record.stage !== 'archived').length
                  return <tr key={type}><td data-label="Type">{info.label}</td><td data-label="Public">{live}</td><td data-label="Not public">{all.length - live - archived}</td><td data-label="Archived">{archived}</td></tr>
                })}
              </tbody>
            </table>
          </Card>
        </div>
        <aside aria-label="Site health and feedback">
          <Card title="Site health"><Health rows={healthFor(db)} /></Card>
          <Card title="Did this page help? (sample figures)"><p>Yes: {db.feedback.yes} of {answered} answers.</p></Card>
        </aside>
      </div>
    </>
  )
}
