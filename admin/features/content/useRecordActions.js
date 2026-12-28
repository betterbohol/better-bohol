// Everything that can be done to one record. The list menu and the editor both use it.
import {
  Archive, CalendarCheck, CopyPlus, EyeOff, Globe, History, RotateCcw, Search, Send, Trash2,
} from 'lucide-react'
import { ARCHIVE_REASONS } from '../../core/constants.js'
import { TYPES } from '../../core/contentTypes.js'
import { can } from '../../core/permissions.js'
import * as content from '../../core/services/contentService.js'
import { publicView, recheckDue } from '../../core/workflow.js'
import { useAction, useFeedback, useSession } from '../../shared/hooks.js'

const iso = value => (value ? new Date(value).toISOString() : '')

// Each action resolves with the changed record (or true), or null when cancelled or refused.
export function useRecordActions() {
  const { ask, toast } = useFeedback()
  const { run, busy } = useAction()

  // A dialog with fields stays open, with its text, when the change is refused.
  async function form(dialog, work, message) {
    let result
    const values = await ask({ ...dialog, onSubmit: async input => { result = await work(input) } })
    if (!values) return null
    toast(typeof message === 'function' ? message(values) : message)
    return result
  }

  async function confirm(dialog, work, message) {
    return (await ask({ danger: true, ...dialog })) ? run(work, message) : null
  }

  return {
    busy,
    publish: record => form({
      title: `Publish “${record.data.title}”`,
      text: 'Visitors see it as soon as it is published.',
      fields: [
        { key: 'publishAt', label: 'Publish on', type: 'datetime', help: 'Leave empty to publish now.' },
        { key: 'takeDownAt', label: 'Take down on', type: 'datetime', value: record.takeDownAt, help: 'Leave empty to keep it up.' },
      ],
      confirm: 'Publish',
    }, values => content.publish(record.id, { publishAt: iso(values.publishAt), takeDownAt: iso(values.takeDownAt) }),
    values => (values.publishAt ? 'Scheduled' : 'Published. Visitors can see it now.')),

    // The date is required here, so clearing it cannot publish by accident.
    reschedule: record => form({
      title: `Change schedule for “${record.data.title}”`,
      text: 'It stays hidden until the new time.',
      fields: [
        { key: 'publishAt', label: 'Publish on', type: 'datetime', value: record.publishAt, required: true },
        { key: 'takeDownAt', label: 'Take down on', type: 'datetime', value: record.takeDownAt, help: 'Leave empty to keep it up.' },
      ],
      confirm: 'Save schedule',
    }, values => content.publish(record.id, { publishAt: iso(values.publishAt), takeDownAt: iso(values.takeDownAt) }), 'Schedule saved'),

    publishNow: record => confirm(
      { title: 'Publish now?', text: 'Visitors see it at once, without waiting for the scheduled time.', confirm: 'Publish now', danger: false },
      () => content.publish(record.id), 'Published. Visitors can see it now.',
    ),

    archive: record => form({
      title: record.type === 'alerts' ? 'End this alert?' : `Archive this ${TYPES[record.type].singular}?`,
      text: 'It leaves the public lists. You can restore it later.',
      fields: [
        { key: 'reason', label: 'Reason', type: 'select', required: true, options: Object.entries(ARCHIVE_REASONS).map(([value, label]) => ({ value, label })) },
        { key: 'replacementUrl', label: 'New page, if it was replaced', type: 'text', help: 'For example /services/business-permit-new' },
      ],
      confirm: 'Archive', danger: true,
    }, values => content.archive(record.id, values), 'Archived'),

    unpublish: record => confirm(
      { title: 'Take this off the public site?', text: 'It goes back to draft. You can publish it again after approval.', confirm: 'Unpublish' },
      () => content.unpublish(record.id), 'Unpublished. Visitors can no longer see it.',
    ),
    restore: record => run(() => content.restore(record.id), 'Restored as a draft. It needs review before the public sees it.'),
    markChecked: record => run(() => content.markChecked(record.id), 'Marked as checked today'),
    remove: record => confirm(
      { title: 'Delete this draft?', text: 'It was never published. This cannot be undone.', confirm: 'Delete draft' },
      () => content.remove(record.id), 'Draft deleted',
    ),
    requestDelete: record => confirm(
      { title: 'Ask to delete for good?', text: 'A second Super Admin has to confirm. Archiving is usually enough.', confirm: 'Ask to delete' },
      () => content.requestDelete(record.id), 'Waiting for a second Super Admin',
    ),
    confirmDelete: record => confirm(
      { title: 'Delete for good?', text: `${record.deleteRequest.name} asked for this. It cannot be undone.`, confirm: 'Delete for good' },
      () => content.confirmDelete(record.id), 'Deleted for good',
    ),
    cancelDelete: record => run(() => content.cancelDelete(record.id), 'Delete request cancelled'),
  }
}

// The ⋯ menu for a record: views, then workflow, then anything destructive.
export function useRecordMenu() {
  const user = useSession()

  return (record, actions) => {
    const { type, id } = record
    const alert = type === 'alerts'
    const archived = record.stage === 'archived'
    const publisher = can(user, 'content.publish', record)
    const path = `/admin/${type}/${id}`
    return [
      [
        publicView(record) && !alert && { label: 'See public page', icon: Globe, to: `/admin/site?page=${type}&item=${id}` },
        TYPES[type].translatable && { label: 'Version history', icon: History, to: `${path}/history` },
        TYPES[type].translatable && { label: 'Search details', icon: Search, to: `${path}/search` },
        can(user, alert ? 'alert.manage' : 'content.create') && { label: 'Duplicate', icon: CopyPlus, to: `/admin/${type}/new?duplicate=${id}` },
      ],
      [
        publisher && recheckDue(record) && { label: 'Mark source as checked', icon: CalendarCheck, onSelect: () => actions.markChecked(record) },
        publisher && record.stage === 'scheduled' && { label: 'Publish now', icon: Send, onSelect: () => actions.publishNow(record) },
        publisher && !alert && !archived && (record.live || record.stage === 'scheduled') && { label: 'Unpublish', icon: EyeOff, onSelect: () => actions.unpublish(record) },
        publisher && !archived && (!alert || record.live) && { label: alert ? 'End this alert' : 'Archive', icon: Archive, onSelect: () => actions.archive(record) },
        publisher && archived && { label: 'Restore', icon: RotateCcw, onSelect: () => actions.restore(record) },
      ],
      [
        !archived && can(user, 'content.delete-draft', record) && { label: 'Delete draft', icon: Trash2, danger: true, onSelect: () => actions.remove(record) },
        record.everPublic && !record.deleteRequest && can(user, 'content.delete-public') && { label: 'Delete for good', icon: Trash2, danger: true, onSelect: () => actions.requestDelete(record) },
      ],
    ]
  }
}
