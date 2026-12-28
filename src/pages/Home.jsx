import { Link } from 'react-router-dom'
import Hero from '../components/Hero.jsx'
import NewsList from '../components/NewsList.jsx'
import { serviceGroups } from '../data/services.js'
import { site } from '../site.js'

export default function Home() {
  return (
    <>
      <title>{site.name}</title>
      <Hero />
      <section className="container">
        <h2>Latest news</h2>
        <NewsList limit={3} />
      </section>
      <section className="container">
        <h2>Services</h2>
        <ul className="cards">
          {serviceGroups.flatMap(group => group.items).slice(0, 6).map(service => (
            <li key={service.id}>
              <h3><Link to={`/services#${service.id}`}>{service.label}</Link></h3>
              <p>{service.text}</p>
            </li>
          ))}
        </ul>
        <p><Link to="/services">View all services</Link></p>
      </section>
    </>
  )
}
