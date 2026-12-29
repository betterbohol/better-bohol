import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { can, touchedBy, whoCan } from '../../core/permissions.js'
import * as content from '../../core/services/contentService.js'
import { listMedia } from '../../core/services/siteService.js'
import { Field } from '../../shared/Field.jsx'
import { useQuery, useSession } from '../../shared/hooks.js'
import Preview from '../../shared/Preview.jsx'
import { Card, dateTime, Loading, NotFound, PageHeader, Tabs } from '../../shared/ui.jsx'
import Changes from './Changes.jsx'
import { useReview } from './useReview.js'
import './content.css'

export default function ReviewScreen() {
  const { type, id } = useParams()
  const record = useQuery(() => content.get(id), [id])
  const media = useQuery(listMedia)
  if (record.loading || media.loading) return <Loading />
  if (!record.data || record.data.type !== type) return <NotFound />
  return <Review key={id} record={record.data} media={media.data} />
}

function Review({ record, media }) {
  const user = useSession()
  const review = useReview(record)
  const [tab, setTab] = useState('changes')
  const alert = record.type === 'alerts'
  const ability = alert ? 'alert.manage' : 'content.review'

  const blocked = record.stage !== 'in_review' ? 'This is not waiting for review.'
    : touchedBy(record, user) ? 'You wrote or sent this, so a second person has to check it. Use View as to switch.'
      : !can(user, ability, record) ? `Approving needs ${whoCan(ability)}.` : ''

  return (
    <>
      <PageHeader title={`${alert ? 'Confirm' : 'Review'}: ${record.data.title}`} text={record.submittedAt ? `Sent ${dateTime(record.submittedAt)}, ${record.office}` : record.office} back={{ to: `/admin/${record.type}/${record.id}`, label: 'the item' }}>
        <button type="button" className="btn" disabled={Boolean(blocked) || review.busy} onClick={review.sendBack}>Ask for changes</button>
        <button type="button" className="btn primary" disabled={Boolean(blocked) || review.busy || review.remaining > 0} onClick={review.approve}>
          {alert ? 'Confirm and send' : 'Approve'}
        </button>
      </PageHeader>
      {blocked && <p className="banner info">{blocked}</p>}
      {!blocked && review.remaining > 0 && <p className="banner waiting">{review.remaining} check{review.remaining === 1 ? '' : 's'} left before you can {alert ? 'confirm' : 'approve'}.</p>}

      <div className="split">
        <div>
          <Card>
            <Tabs label="What to look at" value={tab} onChange={setTab} tabs={[{ key: 'changes', label: 'Changes' }, { key: 'full', label: 'Full page' }, { key: 'phone', label: 'Phone preview' }]} />
            {tab === 'changes' && (
              <>
                <p className="help">{record.live ? 'Compared with the published version' : 'Nothing is published yet, so everything here is new.'}</p>
                <Changes type={record.type} before={record.live || {}} after={record.data} />
              </>
            )}
            {tab === 'full' && <Preview type={record.type} data={record.data} media={media} />}
            {tab === 'phone' && <div className="phone-frame"><Preview type={record.type} data={record.data} media={media} /></div>}
          </Card>
          <Card title="Comments">
            {record.comments.length ? record.comments.map(item => <p key={item.id}><strong>{item.by}</strong>, {dateTime(item.at)}: {item.text}</p>) : <p className="help">No comments yet.</p>}
            <Field field={{ key: 'comment', label: 'Add a comment', type: 'textarea' }} value={review.comment} error={review.errors.comment} onChange={review.setComment} />
            <button type="button" className="btn" disabled={review.busy || !review.comment.trim()} onClick={review.addComment}>Add comment</button>
          </Card>
        </div>
        <aside aria-label="Review details">
          <Card title="Reviewer checklist">
            {review.labels.map(label => (
              <Field key={label} field={{ key: label, type: 'checkbox', label }} value={review.ticked.includes(label)} disabled={Boolean(blocked)} onChange={on => review.tick(label, on)} />
            ))}
          </Card>
          {record.data.sourceUrl && <Card title="Source"><a className="long-link" href={record.data.sourceUrl} target="_blank" rel="noreferrer">{record.data.sourceUrl}</a></Card>}
          <p className="banner waiting"><strong>Two people, always.</strong> Nobody can approve their own work.</p>
        </aside>
      </div>
    </>
  )
}
