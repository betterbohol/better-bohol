import { Printer, Search } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDate } from '../formatDate.js'
import { legalLinks } from '../site.js'
import { useActiveSection } from '../useActiveSection.js'
import PageTitle from './PageTitle.jsx'

const idFor = title => title.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')

function Contents({ sections, active, query, onSearch }) {
  return (
    <>
      <div className="legal-search">
        <Search size="1rem" aria-hidden="true" />
        <input type="search" placeholder="Search" aria-label="Search this page" autoComplete="off" value={query} onChange={event => onSearch(event.target.value)} />
        <span role="status">{countOf(sections)}</span>
      </div>
      <ol>
        {sections.map(({ id, title }) => (
          <li key={id}><Link to={`#${id}`} aria-current={active === id ? 'location' : undefined}>{title}</Link></li>
        ))}
      </ol>
    </>
  )
}

const countOf = sections => `${sections.length} ${sections.length === 1 ? 'section' : 'sections'}`

// The layout of the terms, privacy and cookie pages.
// updated is a date such as "2026-12-28". sections is a list of { title, body }.
export default function LegalPage({ title, intro, updated, sections }) {
  const article = useRef(null)
  const [query, setQuery] = useState('')
  const [found, setFound] = useState(null) // ids that match the search, or null when not searching
  const active = useActiveSection(article, found)

  const all = sections.map(section => ({ ...section, id: idFor(section.title) }))
  const shown = found ? all.filter(section => found.includes(section.id)) : all
  const contents = { sections: shown, active, query, onSearch: search }

  function search(text) {
    const words = text.trim().toLowerCase()
    setQuery(text)
    setFound(words ? [...article.current.children].filter(section => section.textContent.toLowerCase().includes(words)).map(section => section.id) : null)
  }

  return (
    <div className="legal">
      <div className="legal-header">
        <div>
          <PageTitle intro={intro}>{title}</PageTitle>
          <p className="legal-updated">Last updated <time dateTime={updated}>{formatDate(updated)}</time></p>
        </div>
        <button type="button" className="legal-print" onClick={() => window.print()}>
          <Printer size="1rem" aria-hidden="true" />
          Print or save as PDF
        </button>
      </div>

      <div className="legal-layout">
        <nav className="legal-contents" aria-label="On this page">
          <h2>On this page</h2>
          <Contents {...contents} />
        </nav>
        <details className="legal-contents-small">
          <summary>On this page <span>{countOf(shown)}</span></summary>
          <Contents {...contents} />
        </details>

        <div>
          <div ref={article}>
            {all.map(({ id, title, body }) => (
              <section key={id} id={id} hidden={!shown.some(section => section.id === id)}>
                <h2>{title}</h2>
                <div className="legal-text">{body}</div>
              </section>
            ))}
          </div>
          {shown.length === 0 && <p className="notice">No section matches your search.</p>}
        </div>
      </div>

      <nav className="legal-related" aria-labelledby="related-title">
        <h2 id="related-title">Related pages</h2>
        <ul>
          {[...legalLinks, { to: '/contact', label: 'Contact' }].map(link => <li key={link.to}><Link to={link.to}>{link.label}</Link></li>)}
        </ul>
      </nav>
    </div>
  )
}
