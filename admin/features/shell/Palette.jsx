// Ctrl+K: jump to a page, start something new, or find a record.
import { CornerDownLeft, FileText, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDb } from '../../core/db.js'
import { search } from '../../core/selectors.js'
import { useSession } from '../../shared/hooks.js'

export default function Palette({ nav, create, close }) {
  const user = useSession()
  const navigate = useNavigate()
  const dialog = useRef(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  useEffect(() => { dialog.current.showModal() }, [])

  const needle = query.trim().toLowerCase()
  const fits = item => item.label.toLowerCase().includes(needle)
  const found = needle ? search(getDb(), user, query) : []
  const options = [
    ...found.slice(0, 7).map(item => ({ key: `${item.kind}-${item.id}`, label: item.title, hint: item.kind, to: item.to, icon: FileText })),
    ...create.filter(fits).map(item => ({ ...item, key: item.to, hint: 'Create' })),
    ...nav.flatMap(group => group.items).filter(fits).map(item => ({ ...item, key: item.to, hint: 'Page' })),
    ...(needle ? [{ key: 'all', label: `See all results for “${query.trim()}”`, hint: `${found.length}`, to: `/admin/search?query=${encodeURIComponent(query.trim())}`, icon: Search }] : []),
  ]
  const at = Math.min(active, options.length - 1)

  const go = option => {
    close()
    navigate(option.to)
  }

  function keys(event) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step) {
      event.preventDefault()
      const next = (at + step + options.length) % options.length
      setActive(next)
      document.getElementById(`palette-${next}`)?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter' && options[at]) {
      event.preventDefault()
      go(options[at])
    }
  }

  return (
    <dialog ref={dialog} className="palette" aria-label="Search" onClose={close} onClick={event => event.target === dialog.current && close()}>
      <label className="palette-input">
        <Search size={18} aria-hidden="true" />
        <input type="text" autoFocus role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={options.length ? `palette-${at}` : undefined}
          aria-label="Search content, reports, people" placeholder="Search content, reports, people" value={query}
          onChange={event => { setQuery(event.target.value); setActive(0) }} onKeyDown={keys} />
      </label>
      <ul id="palette-list" role="listbox" aria-label="Results">
        {options.map((option, index) => (
          <li key={option.key} id={`palette-${index}`} role="option" aria-selected={index === at} onMouseMove={() => setActive(index)} onClick={() => go(option)}>
            <option.icon size={18} aria-hidden="true" />
            <span>{option.label}</span>
            <small>{option.hint}</small>
            {index === at && <CornerDownLeft size={14} aria-hidden="true" />}
          </li>
        ))}
      </ul>
    </dialog>
  )
}
