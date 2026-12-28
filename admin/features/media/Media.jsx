import { Archive, Ellipsis, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { can } from '../../core/permissions.js'
import { listMedia } from '../../core/services/siteService.js'
import DataList from '../../shared/DataList.jsx'
import { Field } from '../../shared/Field.jsx'
import { useQuery, useSession } from '../../shared/hooks.js'
import Menu from '../../shared/Menu.jsx'
import { Badge, Card, date, Failure, Loading, PageHeader } from '../../shared/ui.jsx'
import { useMedia } from './useMedia.js'

const stateOf = item => {
  if (item.archived) return { label: 'Archived', tone: 'neutral' }
  if (!item.alt) return { label: 'Needs description', tone: 'problem' }
  if (item.consent === 'missing') return { label: 'Needs consent', tone: 'waiting' }
  return { label: 'Ready', tone: 'good' }
}

const consent = [
  { value: 'none-needed', label: 'No person can be recognised' },
  { value: 'given', label: 'People agreed to be shown' },
  { value: 'missing', label: 'Consent not yet recorded' },
]

export default function Media() {
  const user = useSession()
  const media = useQuery(listMedia)
  const form = useMedia()
  const upload = can(user, 'media.upload')

  if (media.loading) return <Loading />
  if (media.error) return <Failure error={media.error} />

  return (
    <>
      <PageHeader title="Media" text="Pictures with a description and consent can be used in articles">
        {upload && <button type="button" className="btn primary" onClick={() => form.open()}><Plus size={18} aria-hidden="true" />Add picture</button>}
      </PageHeader>

      {form.form && (
        <Card title={form.form.id ? 'Edit picture' : 'New picture'}>
          <form onSubmit={form.save} noValidate>
            <Field field={{ key: 'file', label: 'Picture file', type: 'file' }} error={form.errors.src} onChange={() => {}}>
              {props => <input {...props} type="file" accept="image/*" onChange={event => form.choose(event.target.files[0])} />}
            </Field>
            {form.form.src && <img className="chosen-picture" src={form.form.src} alt={form.form.alt} />}
            <Field field={{ key: 'title', label: 'Name', required: true }} value={form.form.title} error={form.errors.title} onChange={form.set('title')} />
            <Field field={{ key: 'alt', label: 'Description for people who cannot see it', type: 'textarea', help: 'Say what the picture shows. Needed before it can be used.' }} value={form.form.alt} onChange={form.set('alt')} />
            <Field field={{ key: 'caption', label: 'Caption' }} value={form.form.caption} onChange={form.set('caption')} />
            <Field field={{ key: 'credit', label: 'Credit' }} value={form.form.credit} onChange={form.set('credit')} />
            <Field field={{ key: 'consent', label: 'People in the picture', type: 'select', options: consent }} value={form.form.consent} onChange={form.set('consent')} />
            <div className="actions">
              <button type="submit" className="btn primary" disabled={form.busy}>Save picture</button>
              <button type="button" className="btn" onClick={form.close}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      <DataList
        label="Pictures"
        rows={media.data}
        defaultSort="added:desc"
        tabs={[
          { key: 'active', label: 'All', filter: item => !item.archived },
          { key: 'fix', label: 'Needs attention', filter: item => !item.archived && stateOf(item).tone !== 'good' },
          { key: 'archived', label: 'Archived', filter: item => item.archived },
        ]}
        searchText={item => `${item.title} ${item.alt} ${item.credit}`}
        columns={[
          { key: 'thumb', label: 'Picture', render: item => <img className="thumb" src={item.src} alt={item.alt} /> },
          { key: 'title', label: 'Name', sort: item => item.title, render: item => <strong>{item.title}</strong> },
          { key: 'state', label: 'State', sort: item => stateOf(item).label, render: item => <Badge dot tone={stateOf(item).tone}>{stateOf(item).label}</Badge> },
          { key: 'added', label: 'Added', sort: item => item.uploadedAt, render: item => date(item.uploadedAt) },
          {
            key: 'actions', label: '', className: 'row-actions',
            render: item => (
              <>
                {upload && <button type="button" className="btn" onClick={() => { form.open(item); window.scrollTo(0, 0) }}><Pencil size={14} aria-hidden="true" />Edit<span className="visually-hidden"> {item.title}</span></button>}
                {can(user, 'media.delete') && (
                  <Menu label={`More actions for ${item.title}`} trigger={<Ellipsis size={18} aria-hidden="true" />} groups={[
                    [{ label: item.archived ? 'Restore' : 'Archive', icon: item.archived ? RotateCcw : Archive, onSelect: () => form.archive(item) }],
                    [item.archived && { label: 'Delete picture', icon: Trash2, danger: true, onSelect: () => form.remove(item) }],
                  ]} />
                )}
              </>
            ),
          },
        ]}
        empty={{ title: 'No pictures here', text: 'Add one to use it in articles.' }}
      />
    </>
  )
}
