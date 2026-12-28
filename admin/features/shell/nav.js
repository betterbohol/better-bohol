// Menu groups, icons and who sees them. The sidebar, breadcrumbs and Ctrl+K search all read this.
import {
  Activity, Archive, CalendarDays, ChartColumn, ClipboardCheck, ClipboardList, FileText, House, Image, Landmark, ListChecks,
  MapPinned, MessageSquareWarning, Newspaper, Plug, Settings, Siren, Users,
} from 'lucide-react'
import { TYPES } from '../../core/contentTypes.js'
import { can, inScope } from '../../core/permissions.js'

const typeIcons = { news: Newspaper, services: ListChecks, offices: Landmark, events: CalendarDays, documents: FileText, alerts: Siren }

export function navigation(user, db) {
  const content = can(user, 'content.view')
  const { modules } = db.settings
  const waiting = type => db.records.filter(record => record.type === type && record.stage === 'in_review' && inScope(user, record)).length

  return [
    { label: 'Workspace', items: [
      { to: '/admin', label: 'Home', icon: House, show: true },
      { to: '/admin/review', label: 'Review queue', icon: ClipboardCheck, show: content },
      { to: '/admin/archive', label: 'Archive', icon: Archive, show: content },
    ] },
    { label: 'Public requests', items: [
      { to: '/admin/reports', label: 'Reports', icon: MessageSquareWarning, show: can(user, 'reports') && modules.reports, badge: db.reports.filter(report => report.status === 'new').length },
      { to: '/admin/applications', label: 'Applications', icon: ClipboardList, show: can(user, 'applications'), badge: db.applications.filter(item => item.status === 'received').length },
    ] },
    { label: 'Content', items: [
      ...Object.entries(TYPES).map(([type, info]) => ({ to: `/admin/${type}`, label: info.label, icon: typeIcons[type], show: content && modules[type], badge: waiting(type) })),
      { to: '/admin/media', label: 'Media', icon: Image, show: content },
    ] },
    { label: 'Data and places', items: [
      { to: '/admin/connections', label: 'Connections', icon: Plug, show: can(user, 'connections'), badge: db.connections.filter(item => ['failed', 'attention'].includes(item.status)).length },
      { to: '/admin/portals', label: 'Town portals', icon: MapPinned, show: can(user, 'portals'), badge: db.portals.filter(item => item.status === 'requested').length },
    ] },
    { label: 'Manage', items: [
      { to: '/admin/analytics', label: 'Analytics', icon: ChartColumn, show: can(user, 'analytics') },
      { to: '/admin/users', label: 'Users and roles', icon: Users, show: can(user, 'users') },
      { to: '/admin/activity', label: 'Activity log', icon: Activity, show: can(user, 'activity') },
      { to: '/admin/settings', label: 'Settings', icon: Settings, show: can(user, 'settings') },
    ] },
  ].map(group => ({ ...group, items: group.items.filter(item => item.show) })).filter(group => group.items.length)
}

export const createActions = (user, db) => Object.entries(TYPES)
  .filter(([type]) => db.settings.modules[type] && can(user, type === 'alerts' ? 'alert.manage' : 'content.create'))
  .map(([type, info]) => ({ to: `/admin/${type}/new`, label: info.newLabel, icon: typeIcons[type] }))

const leaves = { new: 'New', review: 'Review', history: 'Version history', search: 'Search details' }

// Home / News / Title / Review
export function breadcrumbs(pathname, db) {
  const [, , section, id, leaf] = pathname.replace(/\/$/, '').split('/')
  if (!section) return [{ label: 'Home' }]
  const other = { search: 'Search', site: 'Public site preview', content: 'All content', review: 'Review queue', archive: 'Archive', reports: 'Reports', applications: 'Applications', media: 'Media', connections: 'Connections', portals: 'Town portals', analytics: 'Analytics', users: 'Users and roles', activity: 'Activity log', settings: 'Settings' }
  const trail = [{ label: 'Home', to: '/admin' }, { label: TYPES[section]?.label || other[section] || 'Page not found', to: `/admin/${section}` }]
  if (id) trail.push({ label: leaves[id] || db.records.find(record => record.id === id)?.data.title || id, to: `/admin/${section}/${id}` })
  if (leaf) trail.push({ label: leaves[leaf] || leaf })
  delete trail.at(-1).to
  return trail
}
