import { useState } from 'react'
import { getDb, now } from '../../core/db.js'
import { can } from '../../core/permissions.js'
import { healthFor, summaryFor, tasksFor } from '../../core/selectors.js'
import { useDb, useSession } from '../../shared/hooks.js'
import { createActions } from '../shell/nav.js'

const today = new Intl.DateTimeFormat('en-PH', { dateStyle: 'full', timeZone: 'Asia/Manila' })

export function useDashboard() {
  useDb()
  const user = useSession()
  const db = getDb()
  const [all, setAll] = useState(false)
  const hour = new Date(now()).getHours()
  const tasks = tasksFor(db, user, now())

  return {
    user, all, setAll, tasks,
    today: today.format(now()),
    greeting: hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening',
    shownTasks: all ? tasks : tasks.slice(0, 6),
    drafts: db.records.filter(record => record.stage === 'draft' && can(user, 'content.edit', record)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    summary: summaryFor(db, user, now()),
    health: healthFor(db, now()),
    activity: db.activity.slice(0, 6),
    create: createActions(user, db),
  }
}
