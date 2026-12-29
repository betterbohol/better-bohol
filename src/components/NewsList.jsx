import { Link } from 'react-router-dom'
import { errorFor } from '../data/errors.js'
import { formatDate } from '../formatDate.js'
import { useApi } from '../useApi.js'

export default function NewsList({ limit }) {
  const { data, code, loading, retry } = useApi('/api/news')
  const items = data?.items?.slice(0, limit) ?? []
  let status = 'News loaded.'
  if (loading) status = 'Loading news…'
  else if (code) status = `News could not be loaded. ${errorFor(code).text}${Number(code) > 0 ? ' (Error ' + code + ')' : ''}`
  else if (!items.length) status = 'No news has been published yet.'

  return (
    <>
      <div className={!loading && !items.length ? 'notice' : undefined}>
        <div role="status" className={loading || items.length ? 'visually-hidden' : undefined}>{status}</div>
        {code && <button type="button" className="button" onClick={retry}>Try again</button>}
      </div>
      {loading && (
        <ul className="cards" aria-hidden="true">
          {[1, 2, 3].map(card => (
            <li key={card} className="card-loading">
              <span />
              <span />
              <span />
            </li>
          ))}
        </ul>
      )}
      {items.length > 0 && (
        <ul className="cards">
          {items.map(item => (
            <li key={item.slug}>
              <time dateTime={item.published_at}>{formatDate(item.published_at)}</time>
              <h3><Link to={`/news/${encodeURIComponent(item.slug)}`}>{item.title}</Link></h3>
              <p>{item.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
