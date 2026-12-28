import { Link } from 'react-router-dom'
import Hero from '../components/Hero.jsx'
import NewsList from '../components/NewsList.jsx'
import ServiceList from '../components/ServiceList.jsx'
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
        <ServiceList preview />
        <p><Link to="/services">Browse all services</Link></p>
      </section>
    </>
  )
}
