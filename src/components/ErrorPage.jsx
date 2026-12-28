import { ChevronRight } from 'lucide-react'
import { errorFor } from '../data/errors.js'
import ButtonLink from './ButtonLink.jsx'
import PageTitle from './PageTitle.jsx'

// <ErrorPage code={503} /> shows the message set in src/data/errors.js.
export default function ErrorPage({ code }) {
  const { title, text, retry } = errorFor(code)
  return (
    <div className="error-page">
      <meta name="robots" content="noindex" />
      <p className="error-code">{Number(code) ? `Error ${code}` : 'Offline'}</p>
      <PageTitle intro={text}>{title}</PageTitle>
      <div className="error-actions">
        {retry && (
          <button type="button" className="button" onClick={() => window.location.reload()}>
            Try again
            <ChevronRight size="1.125rem" aria-hidden="true" />
          </button>
        )}
        <ButtonLink to="/">Go to the homepage</ButtonLink>
      </div>
    </div>
  )
}
