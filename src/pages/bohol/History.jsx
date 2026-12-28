import PageTitle from '../../components/PageTitle.jsx'
import { history } from '../../data/bohol.js'

export default function History() {
  return (
    <>
      <PageTitle intro="Key moments in the story of the province.">History of Bohol</PageTitle>
      <ol className="timeline">
        {history.map(event => (
          <li key={event.year}>
            <strong>{event.year}</strong>
            <h2>{event.title}</h2>
            <p>{event.text}</p>
          </li>
        ))}
      </ol>
    </>
  )
}
