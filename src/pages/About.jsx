import { useRef } from 'react'
import { Link } from 'react-router-dom'
// "Bohol's Chocolate Hills" by Rogel Tura, CC0, from Wikimedia Commons.
import photo from '../assets/chocolate-hills-1920.webp'
import smallPhoto from '../assets/chocolate-hills-960.webp'
import Bars from '../components/Bars.jsx'
import TownTable from '../components/TownTable.jsx'
import { culture, history } from '../data/bohol.js'
import { ages, census, income, totals } from '../data/province.js'
import { repository, site } from '../site.js'
import { useActiveSection } from '../useActiveSection.js'

const number = new Intl.NumberFormat('en-PH')
const share = new Intl.NumberFormat('en-PH', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })

const keyFigures = [
  { name: 'Population', value: number.format(totals.population), note: '2024 census' },
  { name: 'Cities and towns', value: '48', note: '1 city and 47 municipalities' },
  { name: 'Barangays', value: number.format(totals.barangays), note: 'In three districts' },
  { name: 'Land area', value: `${number.format(totals.area)} km²`, note: `${Math.round(totals.population / totals.area)} people per km²` },
]

const contents = [
  { id: 'history', label: 'History' },
  { id: 'location', label: 'Location and land' },
  { id: 'climate', label: 'Climate' },
  { id: 'people', label: 'People' },
  { id: 'towns', label: 'Cities and towns' },
  { id: 'culture', label: 'Culture' },
  { id: 'income', label: 'Income' },
  { id: 'better-bohol', label: `About ${site.name}` },
]

const location = [
  { name: 'Region', value: 'Central Visayas (Region VII)' },
  { name: 'Capital', value: 'Tagbilaran City' },
  { name: 'West', value: 'Cebu Strait' },
  { name: 'Northeast', value: 'Camotes Sea' },
  { name: 'East', value: 'Canigao Channel' },
  { name: 'South', value: 'Bohol Sea' },
  { name: 'Coastline', value: 'About 261 km' },
  { name: 'Highest point', value: 'Mount Matunog, about 864 m' },
  { name: 'Main rivers', value: 'Inabanga, Loboc, Abatan and Ipil' },
  { name: 'Largest nearby islands', value: 'Panglao and Lapinig' },
]

const climate = [
  { name: 'November to April', text: 'The northeast monsoon, or amihan. This is the mildest time of the year, at about 28 °C by day and 25 °C at night.' },
  { name: 'May to July', text: 'Hotter, with very humid days.' },
  { name: 'August to October', text: 'The southwest monsoon, or habagat. Calm weeks alternate with rainy days.' },
]

// From README.md and ROADMAP.md. Keep them the same.
const goals = [
  { name: 'Accessible public information', text: 'Make government information easy to find and understand.' },
  { name: 'Digital government services', text: 'Improve access to public services through practical tools.' },
  { name: 'Transparency and accountability', text: 'Help citizens see how public institutions work.' },
  { name: 'Citizen participation', text: 'Create ways for communities to engage and contribute.' },
  { name: 'Open and sustainable technology', text: 'Build digital tools that others can maintain and reuse.' },
]

const Topics = ({ items }) => (
  <dl className="topics">
    {items.map(item => <div key={item.name}><dt>{item.name}</dt><dd>{item.text}</dd></div>)}
  </dl>
)

export default function About() {
  const sections = useRef(null)
  const active = useActiveSection(sections)
  const allAges = ages.reduce((total, age) => total + age.people, 0)

  return (
    <>
      <title>{`About Bohol | ${site.name}`}</title>
      <header className="hero about-hero">
        <img className="hero-photo" src={photo} srcSet={`${smallPhoto} 960w, ${photo} 1920w`} sizes="100vw" alt="" width="1920" height="1279" fetchPriority="high" />
        <div className="container">
          <h1>About Bohol</h1>
          <p>Bohol is an island province in the Visayas, Philippines, known for the Chocolate Hills. Bohol Island is the country’s first UNESCO Global Geopark.</p>
        </div>
      </header>

      <div className="container">
        <dl className="key-figures">
          {keyFigures.map(({ name, value, note }) => <div key={name}><dt>{name}</dt><dd>{value}<small>{note}</small></dd></div>)}
        </dl>

        <div className="about-layout">
          <nav className="about-contents" aria-labelledby="contents-title">
            <h2 id="contents-title">On this page</h2>
            <ul>
              {contents.map(({ id, label }) => <li key={id}><Link to={`#${id}`} aria-current={active === id ? 'location' : undefined}>{label}</Link></li>)}
            </ul>
          </nav>

          <div ref={sections} className="about-sections">
            <section id="history">
              <h2>History</h2>
              <p className="about-lead">From the settlement of Bool to the province of today.</p>
              <div className="about-split">
                <div>
                  <p>The name Bohol comes from <strong>bo-ol</strong>, a tree that once grew widely on the island. It lives on in Bool, a barangay of Tagbilaran City.</p>
                  <p>In March 1565, the Spanish explorer Miguel López de Legazpi reached Bohol and made peace with Datu Sikatuna. They sealed it with a blood compact, the <strong>Sandugo</strong>, which appears on the flag and seal of the province.</p>
                  <p>Boholanos also resisted Spanish rule. Tamblot led an uprising in 1621, and the revolt that Francisco Dagohoy started in 1744 lasted until 1829. In 1854, Bohol became a province separate from Cebu.</p>
                  <p><Link to="/bohol/history">Read more of the history</Link></p>
                </div>
                <ol className="timeline">
                  {history.map(event => <li key={event.year}><strong>{event.year}</strong><span>{event.title}</span></li>)}
                </ol>
              </div>
            </section>

            <section id="location">
              <h2>Location and land</h2>
              <p className="about-lead">The tenth largest island in the Philippines, with Cebu to the west, Leyte to the northeast and Mindanao to the south.</p>
              <dl className="details">
                {location.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
              </dl>
              <p className="prose">Most of the land is rolling and hilly, and limestone covers about half of the island. Low mountains stand near the coast, around a wide plateau. Near Carmen are the Chocolate Hills, more than 1,200 limestone hills whose grass turns brown in the dry season.</p>
              <p><Link to="/bohol/map">See the map of Bohol</Link></p>
            </section>

            <section id="climate">
              <h2>Climate</h2>
              <p className="about-lead">Warm all year. It can rain in any month, and the interior is cooler than the coast.</p>
              <Topics items={climate} />
              <p><Link to="/bohol/weather">See the weather now</Link></p>
            </section>

            <section id="people">
              <h2>People</h2>
              <p className="about-lead">Bohol grew from {number.format(census[0][1])} people in {census[0][0]} to {number.format(totals.population)} in 2024.</p>
              <Bars caption="Population by census year" heads={['Year', 'Population']} rows={census.map(([year, people]) => ({ name: year, value: people, text: number.format(people) }))} />
              <h3>Age groups</h3>
              <Bars caption="Share of the population in the 2015 census" heads={['Age', 'Share and people']} rows={ages.map(({ name, people }) => ({ name, value: people, text: share.format(people / allAges), note: `${number.format(people)} people` }))} />
            </section>

            <section id="towns">
              <h2>Cities and towns</h2>
              <p className="about-lead">Population in the 2020 and 2015 censuses. Select a heading to sort.</p>
              <TownTable />
              <p><Link to="/bohol/municipalities">See the towns on a map</Link></p>
            </section>

            <section id="culture">
              <h2>Culture</h2>
              <p className="about-lead">Language, festivals, music, food and craft.</p>
              <Topics items={culture.map(({ title, text }) => ({ name: title, text }))} />
            </section>

            <section id="income">
              <h2>Income of the province</h2>
              <p className="about-lead">The provincial government’s regular income reached ₱1.75 billion in 2016, the latest year in our source.</p>
              <Bars caption="Annual regular income in millions of pesos" heads={['Year', 'Millions of pesos']} rows={income.map(([year, pesos]) => ({ name: year, value: pesos, text: `₱${number.format(Math.round(pesos / 1e6))}` }))} />
            </section>

            <section id="better-bohol">
              <h2>{`About ${site.name}`}</h2>
              <p className="about-lead">Technology for a more informed, connected and empowered Bohol.</p>
              <p className="prose">{site.name} is an independent civic technology project. Finding a government service or the latest information often means checking many websites, social media pages and offices. We want to bring it together in one place that is easy to search and understand.</p>
              <p className="notice">This is not an official government website. The Provincial Government’s website is <a href="https://bohol.gov.ph">bohol.gov.ph</a>.</p>
              <Topics items={[
                { name: 'Mission', text: 'To improve access to public information and services through responsible technology, verified government content, systems that work together, citizen participation and lasting collaboration.' },
                { name: 'Vision', text: 'A connected, inclusive and trusted digital ecosystem that helps every Boholano access government information, services, opportunities and public data.' },
              ]} />
              <h3>What we are working toward</h3>
              <Topics items={goals} />
              <h3>Get involved</h3>
              <p className="prose">The project is in early development, and anyone who cares about Bohol is welcome to help. See <a href={`${repository}#contributing`}>how to contribute</a>, read the <a href={`${repository}/blob/main/ROADMAP.md`}>roadmap</a>, or visit the <Link to="/contact">Contact page</Link>.</p>
            </section>

            <section id="sources" className="sources">
              <h2>Where the figures come from</h2>
              <ul>
                <li>Population, age groups and land area: Philippine Statistics Authority, through <a href="https://www.philatlas.com/visayas/r07/bohol.html">PhilAtlas</a>. The 2024 total is from the <a href="https://boholislandnews.com/2025/08/01/bohols-population-rises-to-1-41-million-psa-reports/">Bohol Island News</a> report on the census.</li>
                <li>Income: Bureau of Local Government Finance, through PhilAtlas.</li>
                <li>Districts: <a href="https://ppdo.bohol.gov.ph">Provincial Planning and Development Office</a>.</li>
                <li>History, land and climate: <a href="https://en.wikipedia.org/wiki/Bohol">Wikipedia</a>.</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
