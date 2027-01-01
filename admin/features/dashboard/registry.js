// Which icon and component draw each widget. What a widget is, and who may use it, is in core/dashboard.js.
import {
  Activity, Bell, CalendarDays, ChartColumn, ClipboardCheck, FilePen, Gauge, HeartPulse, LayoutGrid, ListTodo, ScrollText, Send, Target, Users, Zap,
} from 'lucide-react'
import { lazyFile } from '../../../src/newRelease.js'
import { ListWidget, Publishing } from './widgets/Lists.jsx'
import { Actions, Overview, People, Performance } from './widgets/Numbers.jsx'

// Loaded when somebody has them on their dashboard.
const Chart = lazyFile(() => import('./widgets/Chart.jsx'))
const System = lazyFile(() => import('./widgets/System.jsx'))

const feed = (icon, empty) => ({ icon, Body: ListWidget, empty })

export const REGISTRY = {
  overview: { icon: LayoutGrid, Body: Overview },
  tasks: feed(ListTodo, 'Nothing is waiting for you.'),
  approvals: feed(ClipboardCheck, 'Nothing waits for approval.'),
  actions: { icon: Zap, Body: Actions },
  drafts: feed(FilePen, 'No drafts in progress.'),
  submissions: feed(Send, 'Nothing was sent for review yet.'),
  publishing: { icon: Target, Body: Publishing },
  performance: { icon: Gauge, Body: Performance },
  analytics: { icon: ChartColumn, Body: Chart },
  people: { icon: Users, Body: People },
  notifications: feed(Bell, 'Nothing new.'),
  calendar: feed(CalendarDays, 'Nothing is planned in this time.'),
  activity: feed(Activity, 'Nothing has happened yet.'),
  audit: feed(ScrollText, 'Nothing has happened yet.'),
  system: { icon: HeartPulse, Body: System },
}
