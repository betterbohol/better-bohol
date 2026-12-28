import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { can } from '../../core/permissions.js'
import * as content from '../../core/services/contentService.js'
import DataList from '../../shared/DataList.jsx'
import { useAction, useFeedback, useQuery, useSession } from '../../shared/hooks.js'
import { Badge, Card, dateTime, Loading, NotFound, PageHeader } from '../../shared/ui.jsx'
import Changes from './Changes.jsx'
import './content.css'

export default function History() {
  const { type, id } = useParams()
  const user = useSession()
  const navigate = useNavigate()
  const { ask } = useFeedback()
  const action = useAction()
  const query = useQuery(() => content.get(id), [id])
  const [viewing, setViewing] = useState(0)

  if (query.loading) return <Loading />
  const record = query.data
  if (!record || record.type !== type) return <NotFound />

  const latest = record.versions.length
  const shown = record.versions.find(item => item.n === (viewing || latest))
  const previous = record.versions.find(item => item.n === shown.n - 1)
  const mayRestore = can(user, 'content.edit', record) && record.stage !== 'archived'

  async function restore(n) {
    const sure = await ask({ title: `Restore version ${n}?`, text: 'It makes a new draft from the old text. The draft still needs review before the public sees it.', confirm: 'Restore as draft' })
    if (sure && await action.run(() => content.restoreVersion(id, n), `Version ${n} restored as a new draft`)) navigate(`/admin/${type}/${id}`)
  }

  return (
    <>
      <PageHeader title="Version history" text={record.data.title} back={{ to: `/admin/${type}/${id}`, label: 'the item' }} />
      <DataList
        label="Versions"
        rows={[...record.versions].reverse()}
        rowKey={row => row.n}
        columns={[
          { key: 'n', label: 'Version', render: row => <>{row.n} {row.n === latest && <Badge tone="info">Current</Badge>}</> },
          { key: 'at', label: 'When', render: row => dateTime(row.at) },
          { key: 'by', label: 'Who', render: row => row.by },
          { key: 'note', label: 'What happened', render: row => row.note },
          {
            key: 'actions', label: '', className: 'row-actions',
            render: row => (
              <>
                <button type="button" className="btn" onClick={() => setViewing(row.n)}>Compare<span className="visually-hidden"> version {row.n}</span></button>
                {row.n !== latest && mayRestore && <button type="button" className="btn" disabled={action.busy} onClick={() => restore(row.n)}>Restore<span className="visually-hidden"> version {row.n}</span></button>}
              </>
            ),
          },
        ]}
      />
      <Card title={previous ? `Version ${previous.n} compared with version ${shown.n}` : `Version ${shown.n}`}>
        <Changes type={type} before={previous?.data || {}} after={shown.data} />
      </Card>
    </>
  )
}
