import { Link } from 'react-router-dom'
import { services } from '../data/services.js'

export default function ServiceList({ items = services.slice(0, 3), preview = false }) {
  return (
    <ul className="cards service-list">
      {items.map(service => (
        <li key={service.id} id={preview ? undefined : service.id}>
          <small>{service.category}</small>
          <h3>{preview ? <Link to={`/services#${service.id}`}>{service.name}</Link> : service.name}</h3>
          <p>{service.summary}</p>
          {!preview && (
            <details>
              <summary>Service details<span className="visually-hidden"> for {service.name}</span></summary>
              <dl>
                <dt>What you need</dt><dd>{service.requirements}</dd>
                <dt>Fee</dt><dd>{service.fee}</dd>
                <dt>Processing time</dt><dd>{service.time}</dd>
                <dt>Phone extension</dt><dd>{service.extension}</dd>
              </dl>
              <a href={service.source}>2026 Citizen's Charter (PDF)</a>
            </details>
          )}
        </li>
      ))}
    </ul>
  )
}
