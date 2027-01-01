import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { Suspense, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ErrorPage from '../../components/ErrorPage.jsx'
import { totals, towns } from '../../data/province.js'
import profiles from '../../data/townProfiles.json'
import { travelGroups } from '../../data/travel.js'
import { formatDate } from '../../formatDate.js'
import { lazyFile } from '../../newRelease.js'
import { reportProblem, site } from '../../site.js'
import { allTowns } from '../../towns.js'
import { useApi } from '../../useApi.js'

const TownMap = lazyFile(() => import('../../components/TownMap.jsx'))

const number = new Intl.NumberFormat('en-PH')
const signed = new Intl.NumberFormat('en-PH', { signDisplay: 'exceptZero' })
const decimal = new Intl.NumberFormat('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const percent = new Intl.NumberFormat('en-PH', { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 })

const province = towns.reduce((total, town) => total + town.people, 0)
const guides = travelGroups.flatMap(group => group.items)

// Towns with a website of their own.
const websites = { Getafe: 'https://getafe.betterbohol.org' }

// The day of each census, to work out the growth per year.
const censusDays = {
  1903: '1903-03-02', 1918: '1918-12-31', 1939: '1939-01-01', 1948: '1948-10-01', 1960: '1960-02-15',
  1970: '1970-05-06', 1975: '1975-05-01', 1980: '1980-05-01', 1990: '1990-05-01', 1995: '1995-09-01',
  2000: '2000-05-01', 2007: '2007-08-01', 2010: '2010-05-01', 2015: '2015-08-01', 2020: '2020-05-01',
}
const day = 24 * 60 * 60 * 1000
const yearsBetween = (from, to) => (new Date(censusDays[to]) - new Date(censusDays[from])) / day / 365.25

// The youngest age in each group of "ages" in townProfiles.json. The last group has no upper end.
const ageStarts = [0, 1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]
const ageLabel = index => index === 0 ? 'Under 1' : index === ageStarts.length - 1 ? '80 and over' : `${ageStarts[index]} to ${ageStarts[index + 1] - 1}`

// Finds the group with the middle person, and assumes that ages are spread evenly inside it.
function medianAge(ages) {
  let left = ages.reduce((total, people) => total + people, 0) / 2
  const group = ages.findIndex(people => left <= people || (left -= people, false))
  return ageStarts[group] + left / ages[group] * (ageStarts[group + 1] - ageStarts[group])
}

function Table({ caption, columns, rows, className = '', ...props }) {
  return (
    <div className={`table-scroll ${className}`} role="region" aria-label={caption} tabIndex={0}>
      <table className="town-table" {...props}>
        <caption>{caption}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>
          {rows.map(([first, ...cells]) => <tr key={first}><th scope="row">{first}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  )
}

export default function Town() {
  const { slug } = useParams()
  const town = allTowns.find(item => item.slug === slug)
  return town ? <Profile key={slug} town={town} /> : <ErrorPage code={404} />
}

function Profile({ town }) {
  const [streets, setStreets] = useState(false)
  const focus = useMemo(() => ({ name: town.name }), [town])
  const { census, households, ages, barangays, next, center: [latitude, longitude] } = profiles[town.name]
  const city = town.type === 'City'
  const title = city ? town.name : `Municipality of ${town.name}`
  const neighbors = next.map(name => allTowns.find(item => item.name === name))
  const website = websites[town.name]
  const [, livingInHouseholds, homes] = households.at(-1)
  const householdSize = decimal.format(livingInHouseholds / homes)
  const median = decimal.format(medianAge(ages))

  const summary = [
    { name: city ? 'City' : 'Municipality', value: town.name },
    { name: 'District', value: town.districtName },
    { name: 'Barangays', value: town.barangays },
    { name: 'Population (2020)', value: number.format(town.people) },
    { name: 'Population (2015)', value: number.format(town.before) },
    { name: 'Land area', value: `${number.format(town.area)} km²` },
    { name: 'People per km²', value: number.format(Math.round(town.people / town.area)) },
    { name: 'Household population (2015)', value: number.format(livingInHouseholds) },
    { name: 'Households (2015)', value: number.format(homes) },
    { name: 'Average household size', value: householdSize },
    { name: 'Median age (2015)', value: `${median} years` },
    { name: 'ZIP code', value: town.zip },
    { name: 'Services', value: <Link to="/services">Browse services <ArrowRight size=".9rem" aria-hidden="true" /></Link> },
    ...(website ? [{ name: 'Website', value: <a href={website}>{website.replace('https://', '')}</a> }] : []),
  ]

  return (
    <>
      <title>{`${town.name}, Bohol | ${site.name}`}</title>
      <header className="page-band">
        <div className="container">
          <Link className="town-back" to="/bohol/municipalities"><ArrowLeft size="1rem" aria-hidden="true" /> All towns</Link>
          <h1 className="notranslate" translate="no">{title}</h1>
          <p>{city ? 'City' : 'Municipal'} information and community profile.</p>
        </div>
      </header>

      <div className="container town-layout">
        <aside className="town-summary" aria-labelledby="summary-title">
          <h2 id="summary-title">Summary data</h2>
          <dl>{summary.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          <section>
            <h3><MapPin size="1rem" aria-hidden="true" /> Location</h3>
            <Suspense fallback={<p className="town-map" role="status">Loading map…</p>}>
              <TownMap focus={focus} markers={false} streets={streets} small />
            </Suspense>
            {/* Off at first, because OpenStreetMap then sees the visitor's IP address. The privacy policy says so. */}
            <label className="town-streets"><input type="checkbox" checked={streets} onChange={event => setStreets(event.target.checked)} /> Show the street map</label>
            <a className="town-map-link" href={`https://www.openstreetmap.org/#map=12/${latitude}/${longitude}`}>Open in OpenStreetMap <ArrowUpRight size=".9rem" aria-hidden="true" /></a>
            <p>Middle of the {city ? 'city' : 'town'}: about {latitude.toFixed(2)}° N, {longitude.toFixed(2)}° E. Borders are approximate.</p>
          </section>
          <section className="town-sources">
            <h3>Sources</h3>
            <ul>
              <li>Population, households, ages, barangays and land area: Philippine Statistics Authority, through <a href="https://www.philatlas.com/visayas/r07/bohol.html">PhilAtlas</a>. We worked out the growth, averages and median age.</li>
              <li>ZIP code: Philippine Postal Corporation.</li>
              <li>Borders and neighboring towns: <a href="https://www.geoboundaries.org">geoBoundaries</a>, from NAMRIA, the Philippine Statistics Authority and OCHA Philippines (<a href="https://creativecommons.org/licenses/by/3.0/igo/">CC BY 3.0 IGO</a>), simplified.</li>
            </ul>
            <p>Found outdated or incorrect data? <a href={reportProblem}>Report it</a></p>
          </section>
        </aside>

        <article className="town-sections">
          <h2>Overview</h2>
          <section>
            <h3>In the province</h3>
            <p>
              {city
                ? `${town.name} is the capital and only city of Bohol, in the ${town.districtName}.`
                : `${town.name} is one of the 47 municipalities of Bohol, in the ${town.districtName}.`}
              {' '}It has {town.barangays} barangays and a land area of {number.format(town.area)} square kilometers. In 2020, {percent.format(town.people / province)} of the people of Bohol lived here.
            </p>
          </section>

          <section>
            <h3>Demographics</h3>
            <p>The table shows every census since 1903 that counted {town.name}. The 2024 census counted {number.format(totals.population)} people in all of Bohol, but we do not have its figures by town yet.</p>
            <Table
              caption="Population history, from census records"
              columns={['Census year', 'Population', 'Change from the census before', 'Growth per year']}
              rows={census.map(([year, people], index) => {
                const [lastYear, before] = census[index - 1] ?? []
                return [year, number.format(people), before ? signed.format(people - before) : '—', before ? percent.format((people / before) ** (1 / yearsBetween(lastYear, year)) - 1) : '—']
              })}
            />

            <h4>Households and ages in 2015</h4>
            <p>In 2015, {number.format(livingInHouseholds)} people lived in {number.format(homes)} households, or {householdSize} people in each on average. The median age was about {median} years: half of the people were younger and half were older.</p>
            <details>
              <summary>View household counts by census year</summary>
              <Table
                caption="Households, from census records"
                columns={['Census year', 'Household population', 'Households', 'Average household size']}
                rows={households.map(([year, people, count]) => [year, number.format(people), number.format(count), decimal.format(people / count)])}
              />
            </details>
            <details>
              <summary>View 2015 population by age group</summary>
              <Table
                caption="Ages, from the 2015 census"
                columns={['Age group', 'Population', 'Share of the population']}
                rows={ages.map((people, index) => [ageLabel(index), number.format(people), percent.format(people / town.before)])}
              />
            </details>
          </section>

          <section>
            <h3>Barangays</h3>
            <p>The {town.barangays} barangays of {town.name} and how many people lived in each.</p>
            <Table
              className="barangay-scroll notranslate"
              translate="no"
              caption="Population of each barangay, from the 2020 and 2015 censuses"
              columns={['Barangay', '2020', '2015', 'Change']}
              rows={barangays.map(([name, people, before]) => [name, number.format(people), number.format(before), signed.format(people - before)])}
            />
          </section>

          {neighbors.length > 0 && (
            <section>
              <h3>Neighboring towns</h3>
              <p>Places that share a land border with {town.name}:</p>
              <ul className="town-neighbors notranslate" translate="no">
                {neighbors.map(({ name, to }) => <li key={name}><Link to={to}>{name}</Link></li>)}
              </ul>
            </section>
          )}
        </article>
      </div>

      <Related town={town} />
    </>
  )
}

// Travel guides for this town, and news that mentions it.
function Related({ town }) {
  const { data } = useApi('/api/news')
  const name = town.name.replace(' City', '')
  const places = guides.filter(guide => guide.towns?.includes(town.name))
  const news = (data?.items ?? []).filter(item => new RegExp(`\\b${name}\\b`, 'i').test(`${item.title} ${item.summary ?? ''}`)).slice(0, 6)

  return (
    <section className="town-related" aria-labelledby="related-title">
      <div className="container">
        <div className="town-related-head">
          <div>
            <p className="eyebrow">More from {name}</p>
            <h2 id="related-title">Explore {name}</h2>
            <p>Travel guides and news about this place.</p>
          </div>
          <Link to="/news">View all news <ArrowRight size="1rem" aria-hidden="true" /></Link>
        </div>
        {places.length + news.length > 0
          ? (
            <ul className="cards">
              {places.map(({ id, icon: Icon, label, text }) => (
                <li key={id}>
                  <small>Travel</small>
                  <h3><Icon size="1.1rem" aria-hidden="true" /> <Link to={`/travel#${id}`}>{label}</Link></h3>
                  <p>{text}</p>
                </li>
              ))}
              {news.map(item => (
                <li key={item.slug}>
                  <small>News, {formatDate(item.published_at)}</small>
                  <h3><Link to={`/news/${encodeURIComponent(item.slug)}`}>{item.title}</Link></h3>
                  <p>{item.summary}</p>
                </li>
              ))}
            </ul>
          )
          : <p>No travel guides or news mention {name} yet. See <Link to="/travel">all travel guides</Link>.</p>}
      </div>
    </section>
  )
}
