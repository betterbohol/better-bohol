// How a page looks on search engines and when shared.
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { slugify } from '../../core/contentTypes.js'
import { can, whoCan } from '../../core/permissions.js'
import * as content from '../../core/services/contentService.js'
import { listMedia } from '../../core/services/siteService.js'
import { Field } from '../../shared/Field.jsx'
import { useAction, useQuery, useSession } from '../../shared/hooks.js'
import { Badge, Card, Loading, NotFound, PageHeader } from '../../shared/ui.jsx'
import './content.css'

export default function SearchDetails() {
  const { type, id } = useParams()
  const record = useQuery(() => content.get(id), [id])
  const media = useQuery(listMedia)
  if (record.loading || media.loading) return <Loading />
  if (!record.data || record.data.type !== type) return <NotFound />
  return <Form key={id} record={record.data} media={media.data} />
}

function Form({ record, media }) {
  const user = useSession()
  const navigate = useNavigate()
  const action = useAction()
  const { data, type, id } = record
  const [seo, setSeo] = useState({ title: data.title.slice(0, 60), description: data.summary.slice(0, 160), index: 'Yes', canonical: '', ...data.seo })
  const [slug, setSlug] = useState(data.slug)
  const locked = !can(user, 'content.edit', record) || record.stage === 'archived'
  const picture = media.find(item => item.id === data.image)
  const back = `/admin/${type}/${id}`
  const address = `betterbohol.org/${type}/${slugify(slug) || data.slug}`
  const set = key => value => setSeo(current => ({ ...current, [key]: value }))

  async function save(event) {
    event.preventDefault()
    const done = await action.run(
      () => content.save(id, { seo, slug: slugify(slug) }, { revision: record.revision, note: 'Changed search details' }),
      'Saved as a draft. It needs review before it is public.',
    )
    if (done) navigate(back)
  }

  return (
    <>
      <PageHeader title="Search details" text="How this looks on search engines and social media" back={{ to: back, label: 'the item' }} />
      {locked && <p className="banner info">You can read this but not change it. Editing needs {whoCan('content.edit')}.</p>}
      <div className="split">
        <Card>
          <form onSubmit={save}>
            <Field field={{ key: 'title', label: 'Page title', type: 'text', max: 60 }} value={seo.title} disabled={locked} onChange={set('title')} />
            <Field field={{ key: 'description', label: 'Description', type: 'textarea', max: 160 }} value={seo.description} disabled={locked} onChange={set('description')} />
            <Field field={{ key: 'slug', label: 'Address name', type: 'text', help: address }} value={slug} disabled={locked} onChange={setSlug} />
            <Field field={{ key: 'index', label: 'Show in search engines', type: 'select', options: ['Yes', 'No'] }} value={seo.index} disabled={locked} onChange={set('index')} />
            <Field field={{ key: 'canonical', label: 'Main address, if this page is a copy', type: 'url', help: 'Usually left empty.' }} value={seo.canonical} disabled={locked} onChange={set('canonical')} />
            <p className="actions">
              <Badge tone={seo.title.length > 60 ? 'waiting' : 'good'}>{seo.title.length > 60 ? 'Title is long' : 'Title fits'}</Badge>
              <Badge tone={seo.description.length > 160 ? 'waiting' : 'good'}>{seo.description.length > 160 ? 'Description is long' : 'Description fits'}</Badge>
              {!picture && <Badge tone="waiting">Picture missing</Badge>}
            </p>
            {!locked && <button type="submit" className="btn primary" disabled={action.busy}>Save</button>}
          </form>
        </Card>
        <aside aria-label="Search and sharing details">
          <Card title="On a search engine">
            <p className="help">{address}</p>
            <p className="serp-title">{seo.title}</p>
            <p>{seo.description}</p>
          </Card>
          <Card title="When shared">
            {picture ? <img className="chosen-picture" src={picture.src} alt={picture.alt} /> : <div className="no-picture">No picture</div>}
            <p><strong>{seo.title}</strong></p>
            <p className="help">betterbohol.org</p>
          </Card>
        </aside>
      </div>
    </>
  )
}
