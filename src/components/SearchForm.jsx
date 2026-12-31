import { ArrowRight, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

// Opens the search page with what was typed.
export default function SearchForm({ defaultValue = '' }) {
  const navigate = useNavigate()

  function submit(event) {
    event.preventDefault()
    const words = event.currentTarget.elements.q.value.trim()
    if (words) navigate(`/search?q=${encodeURIComponent(words)}`)
  }

  return (
    <form className="search-form" role="search" action="/search" onSubmit={submit}>
      <Search size="1.25rem" aria-hidden="true" />
      <input type="search" name="q" placeholder="Search" aria-label="Search pages, services and news" autoComplete="off" defaultValue={defaultValue} />
      <button type="submit">Search <ArrowRight size="1rem" aria-hidden="true" /></button>
    </form>
  )
}
