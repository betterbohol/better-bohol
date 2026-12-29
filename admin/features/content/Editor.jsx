// The one editor for news, services, offices, events, documents and alerts.
import { Circle, CircleCheck, Ellipsis, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { LANGUAGES } from '../../core/constants.js'
import { checklist, TYPES } from '../../core/contentTypes.js'
import { can, touchedBy, whoCan } from '../../core/permissions.js'
import * as content from '../../core/services/contentService.js'
import { listMedia } from '../../core/services/siteService.js'
import { publicView, recheckDue } from '../../core/workflow.js'
import { Field } from '../../shared/Field.jsx'
import { useQuery, useSession } from '../../shared/hooks.js'
import Menu from '../../shared/Menu.jsx'
import Preview, { AlertBanner } from '../../shared/Preview.jsx'
import RichText from '../../shared/RichText.jsx'
import { BackLink, Card, date, dateTime, Failure, Loading, NoAccess, NotFound, Status, Tabs } from '../../shared/ui.jsx'
import { useEditor } from './useEditor.js'
import { useRecordMenu } from './useRecordActions.js'
import './content.css'

export default function EditorScreen() {
  const { type, id } = useParams()
  const [params] = useSearchParams()
  const copyOf = id ? null : params.get('duplicate')
  const user = useSession()
  const record = useQuery(() => (id ? content.get(id) : null), [id])
  const copy = useQuery(() => (copyOf ? content.get(copyOf) : null), [copyOf])
  const media = useQuery(listMedia)
  const ability = type === 'alerts' ? 'alert.manage' : 'content.create'

  if (record.loading || copy.loading || media.loading) return <Loading />
  if (record.error) return <Failure error={record.error} />
  if (id && (!record.data || record.data.type !== type)) return <NotFound />
  if (!id && !can(user, ability)) return <NoAccess user={user} ability={ability} />

  return <Editor key={`${type}-${id || copyOf || 'new'}-${user.id}`} type={type} record={record.data} copy={copy.data?.type === type ? copy.data : null} media={media.data} user={user} />
}

function nextStep(record, user, type) {
  if (!record) return 'Save a draft, or send it for review when it is ready.'
  const alert = type === 'alerts'
  if (record.stage === 'draft') return record.live ? 'Send the changes for review. The public keeps seeing the published version until then.' : 'Send it for review when it is ready.'
  if (record.stage === 'in_review') {
    if (touchedBy(record, user)) return 'You wrote or sent this, so a second person has to check it.'
    return can(user, alert ? 'alert.manage' : 'content.review', record) ? 'Check it, then approve or send it back.' : `Waiting for ${whoCan(alert ? 'alert.manage' : 'content.review')}.`
  }
  if (record.stage === 'approved') return can(user, 'content.publish', record) ? 'Publish it now, or set a date.' : `Approved. Waiting for ${whoCan('content.publish')}.`
  if (record.stage === 'scheduled') return `It goes public on ${dateTime(record.publishAt)}.`
  if (record.stage === 'archived') return 'Restore it to make changes. It will need review again.'
  return alert ? 'It ends on its own. End it early when the danger has passed.' : 'Edit and save to start a new version.'
}

const visibility = view => {
  if (!view) return 'Not visible to the public'
  if (view.listed) return 'Visitors can see it'
  return view.redirect ? 'The old address sends visitors to the new page' : 'Visitors can open it by link, marked as old'
}

function Editor({ type, record, copy, media, user }) {
  const info = TYPES[type]
  const editor = useEditor({ type, record, copy, media, user })
  const menu = useRecordMenu()
  const [preview, setPreview] = useState('')
  const { data, lang, errors, busy, actions } = editor

  const alert = type === 'alerts'
  const archived = record?.stage === 'archived'
  const allowed = record ? can(user, 'content.edit', record) && (!alert || can(user, 'alert.manage')) : true
  const locked = archived || !allowed
  const publisher = record && can(user, 'content.publish', record)
  const reviewable = record?.stage === 'in_review' && !touchedBy(record, user) && can(user, alert ? 'alert.manage' : 'content.review', record)
  const view = record && publicView(record)
  const recheck = record && recheckDue(record)
  const unsent = !record || record.stage === 'draft'

  const main = editor.fields.filter(field => !field.side && (lang === 'en' || field.translatable))
  const side = editor.fields.filter(field => field.side)
  const checks = checklist(type, data, media)

  const title = record ? data.title || 'Untitled' : info.newLabel

  const control = field => {
    const key = `${lang}-${field.key}`
    const props = { value: editor.value(field), onChange: next => editor.change(field, next), error: errors[field.key], disabled: locked }
    if (field.type === 'rich') return <RichText key={key} {...props} label={lang === 'en' ? field.label : `${field.label} (${LANGUAGES[lang]})`} media={media} />
    if (field.type === 'image') {
      const options = media.filter(item => !item.archived).map(item => ({ value: item.id, label: item.title }))
      const chosen = media.find(item => item.id === data.image)
      return (
        <div key={key} className="picture-field">
          <Field {...props} field={{ ...field, type: 'select', options }} />
          {chosen && <img className="chosen-picture" src={chosen.src} alt={chosen.alt} />}
          <p className="help"><Link to="/admin/media">Add or describe pictures in Media</Link></p>
        </div>
      )
    }
    // People who work in one office only write for that office.
    if (field.key === 'office' && user.office !== 'all') {
      return <Field key={key} {...props} field={{ ...field, options: [...new Set([data.office, user.office])].filter(Boolean) }} />
    }
    return <Field key={key} {...props} field={lang === 'en' ? field : { ...field, label: `${field.label} (${LANGUAGES[lang]})`, required: false }} />
  }

  // Phone size sits beside the form and follows the typing. Computer size takes the form's place.
  const previewCard = (
    <Card title="Preview">
      <Tabs label="Preview size" tabs={[{ key: 'phone', label: 'Phone' }, { key: 'wide', label: 'Computer' }]} value={preview} onChange={setPreview} />
      <p className="help">Your working copy, not what is published.</p>
      <Preview type={type} data={data} media={media} lang={lang} at={record?.liveAt} />
    </Card>
  )

  return (
    <div className="editor">
      <title>{`${title} | Better Bohol admin`}</title>
      <BackLink to={`/admin/${type}`} label={info.label.toLowerCase()} />
      <header className="editor-head">
        <div>
          <div className="editor-title">
            <h1>{title}</h1>
            {record && <Status record={record} />}
            {record && <span className="help">Version {record.versions.length}</span>}
          </div>
          <p className="help">{record ? `Last saved by ${record.versions.at(-1).by}, ${dateTime(record.updatedAt)}` : copy ? `Copied from “${copy.data.title}”` : 'Not saved yet'}</p>
        </div>
        <div className="save-bar">
          <span className={`save-state ${editor.dirty ? 'unsaved' : ''}`} role="status">{busy ? 'Working…' : editor.dirty ? 'Unsaved changes' : record ? 'All changes saved' : ''}</span>
          <button type="button" className="btn" aria-pressed={Boolean(preview)} onClick={() => setPreview(preview ? '' : 'phone')}>
            {preview ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}{preview ? 'Hide preview' : 'Preview'}
          </button>
          {!locked && <button type="button" className={`btn ${unsent ? '' : 'primary'}`} aria-keyshortcuts="Control+S Meta+S" disabled={busy || Boolean(record && !editor.dirty)} onClick={() => editor.save()}>Save draft</button>}
          {!locked && unsent && <button type="button" className="btn primary" disabled={busy} onClick={editor.send}>{alert ? 'Ask for confirmation' : 'Send for review'}</button>}
          {reviewable && <Link className="btn primary" to="review">{alert ? 'Check and confirm' : 'Review'}</Link>}
          {publisher && !alert && ['approved', 'scheduled'].includes(record.stage) && <button type="button" className="btn primary" disabled={busy || editor.dirty} onClick={record.stage === 'scheduled' ? actions.reschedule : actions.publish}>{record.stage === 'scheduled' ? 'Change schedule' : 'Publish'}</button>}
          {archived && publisher && <button type="button" className="btn primary" disabled={busy} onClick={actions.restore}>Restore</button>}
          {record && <Menu label="More actions" className="btn more" trigger={<Ellipsis size={18} aria-hidden="true" />} groups={menu(record, actions)} />}
        </div>
      </header>

      {editor.recovery && (
        <div className="banner waiting" role="alert">
          <p>You have unsaved changes on this device from {dateTime(editor.recovery.at)}.</p>
          <button type="button" className="btn" onClick={editor.restoreRecovery}>Restore them</button>
          <button type="button" className="btn" onClick={editor.discardRecovery}>Discard</button>
        </div>
      )}
      {editor.newer && editor.dirty && (
        <div className="banner problem" role="alert">
          <p>Someone else saved a newer version while you were editing.</p>
          <button type="button" className="btn" onClick={editor.takeTheirs}>Load theirs</button>
          <button type="button" className="btn" onClick={editor.keepMine}>Keep mine, then save</button>
        </div>
      )}
      {record && !allowed && !archived && <p className="banner info">You can read this but not edit it. Editing needs {whoCan(alert ? 'alert.manage' : 'content.edit')}.</p>}
      {record?.comments.filter(comment => comment.open).map(comment => (
        <p className="banner problem" key={comment.id}><strong>{comment.by} asked for changes:</strong> {comment.text}</p>
      ))}
      {Object.keys(errors).length > 0 && (
        <ul className="banner problem error-list" role="alert">{Object.entries(errors).map(([key, message]) => <li key={key}>{message}</li>)}</ul>
      )}

      <div className={`split ${preview ? 'previewing' : ''}`}>
        <div>
          {preview === 'wide'
            ? previewCard
            : (
              <Card>
                {info.translatable && <Tabs label="Language" tabs={Object.entries(LANGUAGES).map(([key, label]) => ({ key, label }))} value={lang} onChange={editor.setLang} />}
                {lang !== 'en' && (
                  <>
                    <p className="help">English stays as the main text. A person who reads {LANGUAGES[lang]} has to check this before it can be sent.</p>
                    <Field field={{ key: 'checked', type: 'checkbox', label: `A person checked this ${LANGUAGES[lang]} text` }} value={data.i18n?.[lang]?.checked} disabled={locked} error={errors[`i18n.${lang}`]} onChange={editor.setChecked} />
                  </>
                )}
                {main.map(control)}
              </Card>
            )}
        </div>

        <aside aria-label="Article details">
          {record?.deleteRequest && (
            <Card title="Delete for good?">
              <p>{record.deleteRequest.name} asked for this. {record.deleteRequest.by === user.id && 'A second Super Admin has to confirm. Use View as to switch.'}</p>
              {can(user, 'content.delete-public') && (
                <div className="actions">
                  {record.deleteRequest.by !== user.id && <button type="button" className="btn danger" disabled={busy} onClick={actions.confirmDelete}>Confirm delete</button>}
                  <button type="button" className="btn" disabled={busy} onClick={actions.cancelDelete}>Keep it</button>
                </div>
              )}
            </Card>
          )}
          {preview === 'phone' && previewCard}
          {alert && !preview && <Card title="Preview"><AlertBanner data={data} /><p className="help">Alerts repeat official news. Better Bohol never issues its own warnings.</p></Card>}
          <Card title="Status">
            <p>{record ? <Status record={record} /> : 'New'}</p>
            <p><strong>{visibility(view)}</strong></p>
            {view && !['published', 'archived'].includes(record.stage) && <p>They see the published version, not this draft.</p>}
            <p>{nextStep(record, user, type)}</p>
            {record?.takeDownAt && <p>Comes down on {dateTime(record.takeDownAt)}.</p>}
            {recheck && <p>Source checked {date(record.checkedAt || record.liveAt)}. Check again by {date(recheck.due)}.</p>}
            {record && info.translatable && <p className="actions"><Link to="history">Version history</Link><Link to="search">Search details</Link></p>}
            {recheck && publisher && <button type="button" className="btn" disabled={busy} onClick={actions.markChecked}>Mark as checked</button>}
          </Card>

          {side.length > 0 && <Card title="Details">{side.map(control)}</Card>}

          {checks.length > 0 && !archived && (
            <Card title="Before you send">
              <ul className="checks">
                {checks.map(item => (
                  <li key={item.label} className={item.ok ? 'ok' : ''}>
                    {item.ok ? <CircleCheck size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}
                    <span>{item.label}<span className="visually-hidden">{item.ok ? ': done' : ': not done'}</span>{item.optional && !item.ok && ' (optional)'}</span>
                  </li>
                ))}
              </ul>
              <p className="help">These tick themselves from what you have written.</p>
            </Card>
          )}
        </aside>
      </div>
    </div>
  )
}
