import { ArrowDown, ArrowUp } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { totals, towns } from '../data/province.js'
import { allTowns } from '../towns.js'

const number = new Intl.NumberFormat('en-PH')
const area = new Intl.NumberFormat('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const percent = new Intl.NumberFormat('en-PH', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })

const columns = [
  { key: 'name', label: 'City or town' },
  { key: 'district', label: 'District' },
  { key: 'people', label: '2020', show: number },
  { key: 'before', label: '2015', show: number },
  { key: 'change', label: 'Change', show: percent },
  { key: 'area', label: 'Area (km²)', show: area },
  { key: 'density', label: 'People per km²', show: number },
  { key: 'barangays', label: 'Barangays', show: number },
]
const complete = town => ({ ...town, change: town.people / town.before - 1, density: Math.round(town.people / town.area) })
const rows = allTowns.map(complete)
const sum = key => towns.reduce((total, town) => total + town[key], 0)
const whole = complete({ name: 'All of Bohol', district: '', people: sum('people'), before: sum('before'), area: totals.area, barangays: totals.barangays })

const cells = row => columns.slice(1).map(({ key, show }) => <td key={key}>{show ? show.format(row[key]) : row[key]}</td>)

export default function TownTable() {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'people', down: true })

  const shown = rows
    .filter(row => row.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (sort.key === 'name' ? a.name.localeCompare(b.name) : a[sort.key] - b[sort.key]) * (sort.down ? -1 : 1))
  // The first click shows names from A to Z and numbers from the highest.
  const choose = key => setSort({ key, down: sort.key === key ? !sort.down : key !== 'name' && key !== 'district' })

  return (
    <>
      <div className="town-search">
        <input type="search" placeholder="Find a city or town" aria-label="Find a city or town" autoComplete="off" value={query} onChange={event => setQuery(event.target.value)} />
        <span role="status" className="notranslate" translate="no">{shown.length} of {rows.length}</span>
      </div>
      <div className="table-scroll" role="region" aria-label="Cities and towns" tabIndex={0}>
        <table className="towns notranslate" translate="no">
          <thead>
            <tr>
              {columns.map(({ key, label }) => (
                <th key={key} scope="col" aria-sort={sort.key === key ? (sort.down ? 'descending' : 'ascending') : undefined}>
                  <button type="button" onClick={() => choose(key)}>
                    {label}
                    {sort.key === key && (sort.down ? <ArrowDown size="1rem" aria-hidden="true" /> : <ArrowUp size="1rem" aria-hidden="true" />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map(row => <tr key={row.name}><th scope="row"><Link to={row.to}>{row.name}</Link></th>{cells(row)}</tr>)}
          </tbody>
          {!query.trim() && <tfoot><tr><th scope="row">{whole.name}</th>{cells(whole)}</tr></tfoot>}
        </table>
      </div>
    </>
  )
}
