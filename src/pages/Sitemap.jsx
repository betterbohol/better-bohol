import { Newspaper, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDate } from '../formatDate.js'
import { sitemap, site } from '../site.js'
import { useApi } from '../useApi.js'

const countOf = sections => sections.reduce((total, { groups }) => total + groups.reduce((sum, { links }) => sum + links.length, 0), 0)

// Keeps the links with every word. The names of the section and the group count too.
function find(sections, words) {
  if (words.length === 0) return sections
  return sections
    .map(section => ({
      ...section,
      groups: section.groups
        .map(group => ({ ...group, links: group.links.filter(({ label, text }) => words.every(word => `${label} ${text ?? ''} ${group.title ?? ''} ${section.title}`.toLowerCase().includes(word))) }))
        .filter(({ links }) => links.length > 0),
    }))
    .filter(({ groups }) => groups.length > 0)
}

const Links = ({ links }) => (
  <ul className="sitemap-links">
    {links.map(({ to, icon: Icon, label, text }) => (
      <li key={to}>
        <Link to={to}>
          <span className="dropdown-icon"><Icon size="1.125rem" aria-hidden="true" /></span>
          <span><strong>{label}</strong>{text && <small>{text}</small>}</span>
        </Link>
      </li>
    ))}
  </ul>
)

const Names = ({ links }) => (
  <ul className="sitemap-names notranslate" translate="no">
    {links.map(({ to, label }) => <li key={to}><Link to={to}>{label}</Link></li>)}
  </ul>
)

export default function Sitemap() {
  const { data } = useApi('/api/news')
  const [query, setQuery] = useState('')

  const articles = (data?.items ?? []).map(item => ({ to: `/news/${encodeURIComponent(item.slug)}`, icon: Newspaper, label: item.title, text: formatDate(item.published_at) }))
  const all = articles.length > 0 ? [...sitemap, { id: 'news', title: 'News articles', groups: [{ links: articles }] }] : sitemap
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = find(all, words)

  return (
    <>
      <title>{`Sitemap | ${site.name}`}</title>
      <header className="page-band">
        <div className="container">
          <h1>Sitemap</h1>
          <p>Every page and topic on {site.name}, in one place.</p>
        </div>
      </header>

      <div className="container sitemap-search">
        <label>
          <Search size="1.1rem" aria-hidden="true" />
          <input type="search" placeholder="Find a page, topic or town" aria-label="Find a page, topic or town" autoComplete="off" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        {/* Tells screen readers how many links the search found. */}
        <p role="status" className="visually-hidden">{words.length > 0 && `${countOf(shown)} links found`}</p>
      </div>

      <div className="container sitemap-sections">
        {shown.map(({ id, title, compact, groups }) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{title}</h2>
            {/* Groups with a title stand next to each other, each with its links in one column. */}
            <div className={groups[0].title ? 'sitemap-groups' : undefined}>
              {groups.map(group => (
                <div key={group.title ?? id}>
                  {group.title && <h3>{group.title}</h3>}
                  {compact ? <Names links={group.links} /> : <Links links={group.links} />}
                </div>
              ))}
            </div>
          </section>
        ))}
        {shown.length === 0 && <p className="notice">Nothing matches “{query.trim()}”. Try fewer or different words.</p>}
      </div>
    </>
  )
}
