import { Link } from 'react-router-dom'

// Shows the groups from src/data/services.js, travel.js or transparency.js as cards.
export default function TopicList({ groups }) {
  return groups.map(group => (
    <section key={group.title}>
      <h2>{group.title}</h2>
      <ul className="cards">
        {group.items.map(item => (
          <li key={item.id} id={item.id}>
            <h3>{item.to ? <Link to={item.to}>{item.label}</Link> : item.label}</h3>
            <p>{item.more ?? item.text}</p>
            {item.requirements && (
              <details className="service-details">
                <summary>Service details<span className="visually-hidden"> for {item.label}</span></summary>
                <dl>
                  <dt>What you need</dt><dd>{item.requirements}</dd>
                  <dt>Fee</dt><dd>{item.fee}</dd>
                  <dt>Processing time</dt><dd>{item.time}</dd>
                  <dt>Where to go</dt>
                  <dd>Provincial HR office, ground floor, New Provincial Capitol Complex, Lino Chatto Drive, Cogon District, Tagbilaran City</dd>
                  <dt>Office hours</dt><dd>Monday to Friday, 8 am to 5 pm</dd>
                  <dt>Call ahead</dt><dd>412-1188 or 411-0138, extension {item.extension}</dd>
                </dl>
                <p><a href="https://phrmdo.bohol.gov.ph/contact-us/">Confirm details with provincial HR</a></p>
              </details>
            )}
            {item.url && <p><a href={item.url}>{item.source}</a></p>}
          </li>
        ))}
      </ul>
    </section>
  ))
}
