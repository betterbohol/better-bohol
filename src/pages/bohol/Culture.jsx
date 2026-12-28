import PageTitle from '../../components/PageTitle.jsx'
import { culture } from '../../data/bohol.js'

export default function Culture() {
  return (
    <>
      <PageTitle intro="Language, festivals, food, music and craft.">Culture of Bohol</PageTitle>
      <ul className="cards">
        {culture.map(item => (
          <li key={item.title}>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
