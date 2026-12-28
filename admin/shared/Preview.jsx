// How a record looks to a visitor. Used by the editor, review, history and the site preview.
import { LANGUAGES } from '../core/constants.js'
import { sanitize } from './sanitize.js'
import { date, dateTime } from './ui.jsx'

export const translated = (data, lang) => (lang === 'en' ? data : { ...data, ...Object.fromEntries(Object.entries(data.i18n?.[lang] || {}).filter(([, value]) => value && value !== true)) })

export function RichBody({ html }) {
  // Cleaned above: only the editor's own formatting is left.
  return html ? <div className="rich-body" dangerouslySetInnerHTML={{ __html: sanitize(html) }} /> : null
}

const Rows = ({ items }) => (
  <dl className="facts">
    {items.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
)

export function AlertBanner({ data }) {
  const urgent = data.level?.startsWith('Warning')
  return (
    <div className={`alert-banner ${urgent ? 'urgent' : ''}`}>
      <strong>{data.title || 'Headline'}</strong>
      <p>{data.summary || 'What people should do'}</p>
      <p className="meta">{[data.level, data.area].filter(Boolean).join(' · ')}{data.endsAt && ` · until ${dateTime(data.endsAt)}`}</p>
      {data.sourceUrl && <a href={data.sourceUrl} target="_blank" rel="noreferrer">Read the official bulletin</a>}
    </div>
  )
}

export default function Preview({ type, data, media = [], at, lang = 'en' }) {
  if (type === 'alerts') return <AlertBanner data={data} />
  const view = translated(data, lang)
  const picture = media.find(item => item.id === data.image)

  return (
    <article className="preview" lang={lang === 'en' ? 'en' : lang}>
      <h2>{view.title || 'Untitled'}</h2>
      <p className="intro">{view.summary}</p>
      <p className="meta">{[data.office, data.category, at && date(at), lang !== 'en' && LANGUAGES[lang]].filter(Boolean).join(' · ')}</p>
      {picture && (
        <figure>
          <img src={picture.src} alt={picture.alt} />
          {(data.caption || picture.credit) && <figcaption>{[data.caption, picture.credit].filter(Boolean).join(' · ')}</figcaption>}
        </figure>
      )}
      {type === 'services' && (
        <>
          <h3>What to bring</h3>
          <ul>{data.requirements?.map(item => <li key={item}>{item}</li>)}</ul>
          <h3>Steps</h3>
          <ol>{data.steps?.map(item => <li key={item}>{item}</li>)}</ol>
          <Rows items={[['Time', data.processingDays && `${data.processingDays} working days (${data.transaction})`], ['Fee', data.fee]]} />
        </>
      )}
      {type === 'offices' && (
        <>
          <Rows items={[['Phone', data.phone], ['Hotline', data.hotline], ['Email', data.email], ['Address', data.address], ['Hours', data.hours], ['Head', data.head], ['Reports to', data.parent]]} />
          <h3>Responsibilities</h3>
          <ul>{data.responsibilities?.map(item => <li key={item}>{item}</li>)}</ul>
          {data.personnel?.length > 0 && <><h3>People</h3><ul>{data.personnel.map(item => <li key={item}>{item}</li>)}</ul></>}
        </>
      )}
      {type === 'events' && <Rows items={[['Starts', data.startsAt && dateTime(data.startsAt)], ['Ends', data.endsAt && dateTime(data.endsAt)], ['Place', [data.venue, data.town].filter(Boolean).join(', ')], ['Organizer', data.organizer]]} />}
      {type === 'documents' && <Rows items={[['File', data.fileName], ['Reference', data.referenceNo], ['Issued', data.issuedOn && date(data.issuedOn)]]} />}
      <RichBody html={view.body} />
      {data.sourceUrl && <p><a href={data.sourceUrl} target="_blank" rel="noreferrer">Source{data.charterPage && `, ${data.charterPage}`}</a></p>}
    </article>
  )
}
