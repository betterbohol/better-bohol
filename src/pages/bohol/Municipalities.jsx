import { Building2, Map, MapPin, Search } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAddressFilter } from '../../addressFilter.js'
import { lazyFile } from '../../newRelease.js'
import { site } from '../../site.js'
import { allTowns } from '../../towns.js'

const TownMap = lazyFile(() => import('../../components/TownMap.jsx'))

const layerNames = [
  { key: 'borders', label: 'Town borders' },
  { key: 'markers', label: 'Town markers' },
  // Off at first, because OpenStreetMap then sees the visitor's IP address. The privacy policy says so.
  { key: 'streets', label: 'Street map from OpenStreetMap' },
]

export default function Municipalities() {
  const [query, setQuery] = useAddressFilter('q')
  const [focus, setFocus] = useState(null)
  const [layers, setLayers] = useState({ borders: true, markers: true, streets: false })
  const [view, setView] = useState(query ? 'list' : 'map') // Small screens show the map or the list, which has the search. Wide screens show both.
  const list = useRef(null)

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = allTowns.filter(town => words.every(word => `${town.name} ${town.districtName} ${town.zip}`.toLowerCase().includes(word)))
  const chosen = allTowns.find(town => town.name === focus?.name)

  const locate = name => { setFocus({ name }); setView('map') }

  // Brings the chosen town into view in the list, without moving the page.
  useEffect(() => {
    const entry = list.current.querySelector('[data-chosen]')
    if (entry) list.current.scrollTop = entry.offsetTop - list.current.offsetTop - 12
  }, [focus])

  return (
    <>
      <title>{`Municipalities of Bohol | ${site.name}`}</title>
      <header className="hero about-hero plain-hero">
        <div className="container">
          <h1>Municipalities of Bohol</h1>
          <p>Explore the 47 towns and one city of Bohol on the map or in the list. Open a profile for its population, barangays and neighboring towns.</p>
        </div>
      </header>

      <div className="container directory" data-view={view}>
        <div className="directory-views" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}><Map size="1.1rem" aria-hidden="true" /> Map</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><Building2 size="1.1rem" aria-hidden="true" /> Directory <span>{allTowns.length}</span></button>
        </div>

        <section className="directory-map" aria-label="Map">
          <div className="directory-frame">
            <Suspense fallback={<p className="town-map" role="status">Loading map…</p>}>
              <TownMap focus={focus} onChoose={locate} {...layers} />
            </Suspense>
            <p className="map-note" role="status">
              {chosen
                ? <><strong className="notranslate" translate="no">{chosen.name}</strong> {chosen.districtName} <Link to={chosen.to}>View profile</Link></>
                : 'Choose a town on the map to see its name and profile. Borders are approximate.'}
            </p>
          </div>
          <fieldset className="map-layers">
            <legend>Show on map</legend>
            {layerNames.map(({ key, label }) => (
              <label key={key}>
                <input type="checkbox" checked={layers[key]} onChange={event => setLayers({ ...layers, [key]: event.target.checked })} />
                {label}
              </label>
            ))}
          </fieldset>
        </section>

        <section className="directory-list" aria-labelledby="directory-title">
          <div className="directory-search">
            <h2 id="directory-title">Town directory</h2>
            <label>
              <Search size="1.1rem" aria-hidden="true" />
              <input type="search" placeholder="Search towns, districts or ZIP codes" aria-label="Search towns, districts or ZIP codes" autoComplete="off" value={query} onChange={event => setQuery(event.target.value)} />
            </label>
            <p role="status">{shown.length === allTowns.length ? '47 towns and 1 city' : `${shown.length} of ${allTowns.length} found`}</p>
          </div>
          <ul ref={list}>
            {shown.map(town => (
              <li key={town.name} data-chosen={town === chosen ? '' : undefined}>
                <div>
                  <h3 className="notranslate" translate="no">{town.name}</h3>
                  <p>{town.districtName} · ZIP {town.zip}</p>
                </div>
                <span>
                  <Link to={town.to} aria-label={`View profile of ${town.name}`}>View profile</Link>
                  <button type="button" aria-label={`Locate ${town.name} on the map`} onClick={() => locate(town.name)}><MapPin size=".95rem" aria-hidden="true" /> Locate</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="container directory-source">Borders: <a href="https://www.geoboundaries.org">geoBoundaries</a>, from NAMRIA, the Philippine Statistics Authority and OCHA Philippines (<a href="https://creativecommons.org/licenses/by/3.0/igo/">CC BY 3.0 IGO</a>), simplified. Districts: <a href="https://ppdo.bohol.gov.ph">Provincial Planning and Development Office</a>.</p>
    </>
  )
}
