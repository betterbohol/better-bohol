import { useParams } from 'react-router-dom'
import { OFFICES } from '../../core/constants.js'
import * as requests from '../../core/services/requestService.js'
import { Field } from '../../shared/Field.jsx'
import { useQuery } from '../../shared/hooks.js'
import { Card, dateTime, Failure, Loading, NotFound, PageHeader } from '../../shared/ui.jsx'
import { DueBadge } from './Reports.jsx'
import { useReport } from './useReport.js'

export default function ReportScreen() {
  const { id } = useParams()
  const report = useQuery(() => requests.getReport(id), [id])
  const all = useQuery(requests.listReports)
  if (report.loading || all.loading) return <Loading />
  if (report.error) return <Failure error={report.error} />
  if (!report.data) return <NotFound />
  return <Report key={id} report={report.data} all={all.data} />
}

function Report({ report, all }) {
  const form = useReport(report)
  const similar = all.filter(item => item.id !== report.id && item.category === report.category && item.status !== 'closed')

  return (
    <>
      <PageHeader title={`${report.id} ${report.title}`} text={`${report.town} · received ${dateTime(report.receivedAt)}`} back={{ to: '/admin/reports', label: 'reports' }}>
        <DueBadge report={report} />
        <button type="button" className="btn" disabled={form.busy || report.sentToOffice === report.office} onClick={form.send}>
          {report.sentToOffice === report.office ? `Sent to ${report.office}` : `Send to ${report.office} office`}
        </button>
      </PageHeader>
      <div className="split">
        <div>
          <Card title="What happened"><p>{report.details}</p></Card>
          <Card title="Public replies">
            {report.replies.length ? report.replies.map(item => <p key={item.at}><strong>{item.by}</strong>, {dateTime(item.at)}: {item.text}</p>) : <p className="help">No reply yet.</p>}
            <Field field={{ key: 'reply', label: 'Reply, seen by the public', type: 'textarea' }} value={form.text} error={form.errors.reply} onChange={form.setText} />
            <div className="actions">
              <button type="button" className="btn" onClick={form.useTemplate}>Use a reply template</button>
              <button type="button" className="btn primary" disabled={form.busy || !form.text.trim()} onClick={form.reply}>Post reply</button>
            </div>
          </Card>
          <Card title="Private notes">
            {report.notes.map(item => <p key={item.id}><strong>{item.by}</strong>, {dateTime(item.at)}: {item.text}</p>)}
            <Field field={{ key: 'note', label: 'Note for staff only', type: 'textarea' }} value={form.note} error={form.errors.note} onChange={form.setNote} />
            <button type="button" className="btn" disabled={form.busy || !form.note.trim()} onClick={form.addNote}>Add note</button>
          </Card>
        </div>
        <aside aria-label="Report handling">
          <Card title="Handling">
            <Field field={{ key: 'status', label: 'Status', type: 'select', options: Object.entries(requests.REPORT_STATUSES).map(([value, label]) => ({ value, label })) }} value={report.status} onChange={value => value && form.update({ status: value })} />
            <Field field={{ key: 'category', label: 'Category', type: 'select', options: requests.REPORT_CATEGORIES }} value={report.category} onChange={value => value && form.update({ category: value })} />
            <Field field={{ key: 'office', label: 'Office', type: 'select', options: OFFICES }} value={report.office} onChange={value => value && form.update({ office: value })} />
            <Field field={{ key: 'duplicateOf', label: 'Same problem as', type: 'select', options: similar.map(item => ({ value: item.id, label: `${item.id} ${item.title}` })) }} value={report.duplicateOf} onChange={value => form.update({ duplicateOf: value })} />
          </Card>
          <Card title="Contact details">
            {!report.hasContact ? <p>They did not leave any.</p>
              : form.contact ? <p>{form.contact.name}<br />{form.contact.phone}</p>
                : <><p>Name and phone are hidden. Opening them is recorded.</p><button type="button" className="btn" disabled={form.busy} onClick={form.reveal}>Show contact</button></>}
          </Card>
          <button type="button" className="btn danger" onClick={form.remove}>Delete report</button>
        </aside>
      </div>
    </>
  )
}
