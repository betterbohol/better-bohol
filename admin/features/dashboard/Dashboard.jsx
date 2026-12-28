// Home: work that needs this person first, then the numbers, then what happened.
import { ClipboardCheck, FilePen, Globe, MessageSquareWarning, Plug, Plus, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { TYPES } from '../../core/contentTypes.js'
import { can } from '../../core/permissions.js'
import { dueLabel, recordPath } from '../../core/selectors.js'
import { Badge, date, dateTime, PageHeader } from '../../shared/ui.jsx'
import { Health } from '../manage/Analytics.jsx'
import { useDashboard } from './useDashboard.js'
import './Dashboard.css'

function Panel({ title, count, link, children }) {
  return (
    <section className="card panel">
      <div className="panel-head">
        <h2>{title}{count > 0 && <span className="count">{count}</span>}</h2>
        {link && <Link to={link.to}>{link.label}</Link>}
      </div>
      {children}
    </section>
  )
}

export default function Dashboard() {
  const home = useDashboard()
  const { user, tasks, drafts, summary, activity, create } = home
  const content = can(user, 'content.view')
  const edits = can(user, 'content.create')

  const metrics = [
    content && { label: 'Published', icon: Globe, value: summary.published, to: '/admin/content?tab=published' },
    content && { label: 'Drafts', icon: FilePen, value: summary.drafts, to: '/admin/content?tab=draft' },
    content && { label: 'In review', icon: ClipboardCheck, value: summary.review, attention: summary.review > 0, to: '/admin/review?tab=in_review' },
    content && { label: 'To recheck', icon: RefreshCw, value: summary.recheck, to: '/admin/content?tab=recheck' },
    can(user, 'reports') && { label: 'Late reports', icon: MessageSquareWarning, value: summary.late, attention: summary.late > 0, to: '/admin/reports?tab=late' },
    can(user, 'connections') && { label: 'Data to fix', icon: Plug, value: summary.problems, attention: summary.problems > 0, to: '/admin/connections' },
  ].filter(Boolean)

  return (
    <>
      <PageHeader title={`${home.greeting}, ${user.name.split(' ')[0]}`} text={home.today}>
        {edits && <Link className="btn primary" to="/admin/news/new"><Plus size={18} aria-hidden="true" />New article</Link>}
      </PageHeader>

      <div className={`panels ${edits ? '' : 'single'}`}>
        <Panel title="Your tasks" count={tasks.length} link={content && { to: '/admin/review', label: 'Open review queue' }}>
          {tasks.length === 0 && <p className="panel-empty">Nothing is waiting for you.</p>}
          <ul className="feed">
            {home.shownTasks.map(task => (
              <li key={task.id}>
                <span><Link to={task.to}>{task.text}</Link><span className="help">{task.from}</span></span>
                <Badge tone={task.days < 0 ? 'problem' : task.days === 0 ? 'waiting' : 'info'}>{dueLabel(task.days)}</Badge>
              </li>
            ))}
          </ul>
          {tasks.length > 6 && <button type="button" className="btn" aria-expanded={home.all} onClick={() => home.setAll(!home.all)}>{home.all ? 'Show fewer' : `Show all ${tasks.length}`}</button>}
        </Panel>

        {edits && (
          <Panel title="Continue editing" count={drafts.length} link={{ to: '/admin/content?tab=draft', label: 'View all drafts' }}>
            {drafts.length === 0 && <p className="panel-empty">No drafts in progress.</p>}
            <ul className="feed">
              {drafts.slice(0, 6).map(record => (
                <li key={record.id}>
                  <span><Link to={recordPath(record)}>{record.data.title}</Link><span className="help">{TYPES[record.type].label}, {record.office}</span></span>
                  <time dateTime={record.updatedAt}>{date(record.updatedAt)}</time>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>

      {metrics.length > 0 && (
        <div className="metrics card" role="group" aria-label="Overview">
          {metrics.map(({ label, icon: Icon, value, to, attention }) => (
            <Link key={label} to={to} data-attention={attention || undefined}><span><Icon size={16} aria-hidden="true" />{label}</span><strong>{value}</strong></Link>
          ))}
        </div>
      )}

      <div className="panels">
        <Panel title="Recent activity" link={can(user, 'activity') && { to: '/admin/activity', label: 'View activity log' }}>
          <ul className="feed">
            {activity.map(entry => (
              <li key={entry.id}><span><strong>{entry.userName}</strong> {entry.action} {entry.target}</span><time dateTime={entry.at}>{dateTime(entry.at)}</time></li>
            ))}
          </ul>
        </Panel>
        <Panel title="Site health" link={can(user, 'analytics') && { to: '/admin/analytics', label: 'See all numbers' }}>
          <Health rows={home.health} />
        </Panel>
      </div>

      {create.length > 0 && (
        <section aria-labelledby="quick-create">
          <h2 id="quick-create">Quick create</h2>
          <div className="actions">
            {create.map(({ to, label, icon: Icon }) => <Link key={to} className="btn" to={to}><Icon size={18} aria-hidden="true" />{label}</Link>)}
          </div>
        </section>
      )}
    </>
  )
}
