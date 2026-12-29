import { Link, useParams } from 'react-router-dom'
import ErrorPage from '../components/ErrorPage.jsx'
import PageTitle from '../components/PageTitle.jsx'
import ShareLinks from '../components/ShareLinks.jsx'
import { formatDate } from '../formatDate.js'
import { useApi } from '../useApi.js'

export default function Article() {
  const { slug } = useParams()
  const { data, code, loading } = useApi(`/api/news/${encodeURIComponent(slug)}`)
  if (loading) return <p role="status">Loading article…</p>
  if (code) return <ErrorPage code={code} />
  const { item } = data
  return (
    <article>
      <PageTitle intro={item.summary}>{item.title}</PageTitle>
      <time dateTime={item.published_at}>{formatDate(item.published_at)}</time>
      <ShareLinks title={item.title} path={`/news/${encodeURIComponent(slug)}`} />
      {/* The body is plain text. Clean any HTML on the server before showing it. */}
      <div className="article-body">{item.body}</div>
      <Link to="/news">All news</Link>
    </article>
  )
}
