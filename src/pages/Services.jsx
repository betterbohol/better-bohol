import { useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useAddressFilter } from '../addressFilter.js'
import PageTitle from '../components/PageTitle.jsx'
import TopicList from '../components/TopicList.jsx'
import { serviceGroups } from '../data/services.js'

export default function Services() {
  // Reset filters when following a menu link to another service on this page.
  const { key } = useLocation()
  return <Directory key={key} />
}

function Directory() {
  const searchInput = useRef(null)
  const [query, setQuery] = useAddressFilter('q')
  const [wanted, setCategory] = useAddressFilter('category')
  const category = serviceGroups.some(group => group.title === wanted) ? wanted : ''
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const groups = serviceGroups
    .filter(group => !category || group.title === category)
    .map(group => ({
      ...group,
      items: group.items.filter(item => {
        const text = [group.title, item.label, item.text, item.more, item.requirements, item.source].join(' ').toLowerCase()
        return words.every(word => text.includes(word))
      }),
    }))
    .filter(group => group.items.length)
  const count = groups.reduce((total, group) => total + group.items.length, 0)

  function clearFilters() {
    setQuery('')
    setCategory('')
    searchInput.current.focus()
  }

  return (
    <>
      <PageTitle intro="Find where to go, what to bring and which official website to use.">Services</PageTitle>
      <div className="service-filters" role="search" aria-label="Services">
        <label>Search services
          <input ref={searchInput} type="search" placeholder="Try birth certificate or passport" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <label>Category
          <select value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {serviceGroups.map(group => <option key={group.title} value={group.title}>{group.title}</option>)}
          </select>
        </label>
        {(words.length > 0 || category) && (
          <button type="button" onClick={clearFilters}>Clear filters</button>
        )}
      </div>
      <h2 className="visually-hidden">Matching services</h2>
      <p role="status">{count ? `${count} service${count === 1 ? '' : 's'}` : 'No matching services. Try fewer words or clear the filters.'}</p>
      <TopicList groups={groups} shareServices />
    </>
  )
}
