import { useState } from 'react'
import PageTitle from '../components/PageTitle.jsx'
import ServiceList from '../components/ServiceList.jsx'
import { services } from '../data/services.js'

const categories = [...new Set(services.map(service => service.category))]

export default function Services() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const results = services.filter(service => {
    if (category && service.category !== category) return false
    const text = [service.name, service.category, service.summary, service.requirements].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })

  return (
    <>
      <PageTitle intro="Find help at the Provincial Capitol and check what to bring before you visit.">Services</PageTitle>
      <div className="service-filters" role="search" aria-label="Services">
        <label>Search services
          <input type="search" placeholder="Try letters or policy" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <label>Category
          <select value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => { setQuery(''); setCategory('') }}>Clear filters</button>
      </div>
      <h2 className="visually-hidden">Matching services</h2>
      <p role="status">{results.length ? `${results.length} service${results.length === 1 ? '' : 's'}` : 'No matching services. Try fewer words or clear the filters.'}</p>
      {results.length > 0 && <ServiceList items={results} />}
      <h2>Visit or call</h2>
      <p>Provincial Human Resource Management and Development Office (PHRMDO)<br />
        Ground floor, New Provincial Capitol Complex, Lino Chatto Drive, Cogon District, Tagbilaran City</p>
      <p>Monday to Friday, 8 am to 5 pm. Call 412-1188 or 411-0138 and ask for the extension shown in the service details.</p>
      <p>Confirm requirements and processing times with the <a href="https://phrmdo.bohol.gov.ph/contact-us/">provincial office</a> before you travel.</p>
    </>
  )
}
