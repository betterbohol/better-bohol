import { Phone } from 'lucide-react'
import PageTitle from '../../components/PageTitle.jsx'
import { hotlines } from '../../data/bohol.js'

export default function Hotlines() {
  return (
    <>
      <PageTitle intro="In an emergency, call 911.">Hotlines</PageTitle>
      <ul className="cards">
        {hotlines.map(hotline => (
          <li key={hotline.number}>
            <h2>{hotline.name}</h2>
            <a className="hotline" href={`tel:${hotline.number}`}><Phone size="1.5rem" aria-hidden="true" />{hotline.number}</a>
            <p>{hotline.text}</p>
          </li>
        ))}
      </ul>
      <h2>Local offices</h2>
      <p className="prose">We add local numbers only after checking them. Until then, see the <a href="https://pro7.pnp.gov.ph/bohol-provincial-police-office/">Bohol Provincial Police Office</a> and the <a href="https://bohol.gov.ph">Provincial Government of Bohol</a>.</p>
    </>
  )
}
