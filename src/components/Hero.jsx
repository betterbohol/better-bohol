import { ArrowRight, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
// "Bohol's Chocolate Hills" by Rogel Tura, CC0, from Wikimedia Commons.
import photo from '../assets/chocolate-hills-1920.webp'
import smallPhoto from '../assets/chocolate-hills-960.webp'
import { serviceGroups } from '../data/services.js'
import { reportProblem, site } from '../site.js'
import SearchForm from './SearchForm.jsx'

const hourFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Manila' })

// The greeting in Cebuano and English for the time in Bohol.
function greeting() {
  const hour = Number(hourFormat.format(new Date()))
  if (hour >= 5 && hour < 12) return ['Maayong buntag!', 'Good morning.']
  if (hour >= 12 && hour < 18) return ['Maayong hapon!', 'Good afternoon.']
  return ['Maayong gabii!', 'Good evening.']
}

export default function Hero() {
  const [cebuano, english] = greeting()
  return (
    <section className="hero" aria-labelledby="hero-title">
      <img className="hero-photo" src={photo} srcSet={`${smallPhoto} 960w, ${photo} 1920w`} sizes="100vw" alt="" width="1920" height="1279" fetchPriority="high" />
      <div className="container">
        <p className="hero-greeting"><strong lang="ceb">{cebuano}</strong> {english}</p>
        <h1 id="hero-title">Welcome to Bohol</h1>
        <p>{site.tagline}</p>
        <SearchForm />
        <nav className="hero-links" aria-label="Quick links">
          <span>Quick links:</span>
          <ul>
            {serviceGroups[0].items.slice(0, 3).map(service => <li key={service.id}><Link to={`/services#${service.id}`}>{service.label}</Link></li>)}
          </ul>
        </nav>
        <div className="hero-buttons">
          <Link className="hero-button" href="tel:911">Emergency: 911</a> <Link className="button" to="/services">Browse services <ArrowRight size="1rem" aria-hidden="true" /></Link>
          <a className="hero-button outline" href={reportProblem}><Info size="1rem" aria-hidden="true" /> Report a problem</a>
        </div>
      </div>
    </section>
  )
}
