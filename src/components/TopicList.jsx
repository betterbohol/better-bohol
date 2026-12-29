import { Link } from 'react-router-dom'
import ShareLinks from './ShareLinks.jsx'

function ServiceDetails({ item }) {
  const { office = {}, extension } = item
  const rows = [
    ['What you need', item.requirements],
    ['Fee', item.fee],
    ['Processing time', item.time],
    ['Where to go', [office.name, office.address].filter(Boolean).join(', ')],
    ['Office hours', office.hours],
    ['Call ahead', office.phone && extension ? `${office.phone}, extension ${extension}` : office.phone],
  ].filter(([, value]) => value != null && value !== '')

  if (!rows.length && !office.url) return null
  return (
    <details className="service-details">
      <summary>Service details<span className="visually-hidden"> for {item.label}</span></summary>
      {rows.length > 0 && (
        <dl>
          {rows.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      )}
      {office.url && <p><a href={office.url}>{office.linkLabel || 'Confirm details with the office'}</a></p>}
    </details>
  )
}

// Shows the groups from src/data/services.js, travel.js or transparency.js as cards.
export default function TopicList({ groups, shareServices = false }) {
  return groups.map(group => (
    <section key={group.title}>
      <h2>{group.title}</h2>
      <ul className="cards">
        {group.items.map(item => (
          <li key={item.id} id={item.id}>
            <h3>{item.to ? <Link to={item.to}>{item.label}</Link> : item.label}</h3>
            <p>{item.more ?? item.text}</p>
            <ServiceDetails item={item} />
            {item.url && <p><a href={item.url}>{item.source}</a></p>}
            {shareServices && <ShareLinks title={item.label} path={`/services#${item.id}`} />}
          </li>
        ))}
      </ul>
    </section>
  ))
}
