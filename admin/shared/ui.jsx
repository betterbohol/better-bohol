// Small pieces every screen uses.
import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { describeUser, whoCan } from '../core/permissions.js'
import { statusOf } from '../core/workflow.js'

export function PageHeader({ title, text, children, back }) {
  return (
    <header className="page-head">
      <title>{`${title} | Better Bohol admin`}</title>
      <div>
        {back && <BackLink {...back} />}
        <h1>{title}</h1>
        {text && <p className="sub">{text}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </header>
  )
}

export const Badge = ({ tone = 'neutral', dot, children }) => <span className={`badge ${tone} ${dot ? 'dot' : ''}`}>{children}</span>

export const BackLink = ({ to, label }) => <Link className="back" to={to}><ChevronLeft size={16} aria-hidden="true" />Back to {label}</Link>

export function Status({ record }) {
  const status = statusOf(record)
  return <Badge dot tone={status.tone}>{status.label}</Badge>
}

export const Card = ({ title, children, className = '' }) => (
  <section className={`card ${className}`}>
    {title && <h2>{title}</h2>}
    {children}
  </section>
)

export function Tabs({ tabs, value, onChange, label }) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {tabs.map(tab => (
        <button key={tab.key} type="button" aria-pressed={value === tab.key} onClick={() => onChange(tab.key)}>
          {tab.label}{tab.count !== undefined && <span className="count">{tab.count}</span>}
        </button>
      ))}
    </div>
  )
}

export const Loading = () => (
  <div className="card skeleton" role="status">
    <span className="visually-hidden">Loading…</span>
    <i /><i /><i />
  </div>
)

export const Empty = ({ title = 'Nothing here yet', text, children }) => (
  <div className="empty">
    <h2>{title}</h2>
    {text && <p>{text}</p>}
    {children}
  </div>
)

export const Failure = ({ error }) => (
  <div className="card" role="alert">
    <h2>This could not be loaded</h2>
    <p>{error.message}</p>
    <button type="button" className="btn" onClick={() => window.location.reload()}>Try again</button>
  </div>
)

export const NoAccess = ({ user, ability }) => (
  <div className="card">
    <PageHeader title="You do not have access" />
    <p>You are signed in as <strong>{user.name}</strong> ({describeUser(user)}). This page needs {whoCan(ability)}.</p>
    <p>Ask an Administrator if you need it. Nothing you saved was changed.</p>
    <Link className="btn" to="/admin">Back to home</Link>
  </div>
)

export const NotFound = () => (
  <Empty title="Page not found" text="This item may have been deleted.">
    <Link className="btn" to="/admin">Back to home</Link>
  </Empty>
)

const dateFormat = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeZone: 'Asia/Manila' })
const timeFormat = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' })
export const date = value => (value ? dateFormat.format(new Date(value)) : 'Never')
export const dateTime = value => (value ? timeFormat.format(new Date(value)) : 'Never')
