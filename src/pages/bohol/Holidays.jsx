import PageTitle from '../../components/PageTitle.jsx'
import { holidays, holidayYear } from '../../data/bohol.js'

const format = new Intl.DateTimeFormat('en-PH', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Manila' })

export default function Holidays() { const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date()); const next = holidays.find(holiday => holiday.date >= today);
  return (
    <>
      <PageTitle intro="National holidays and the ones only Bohol has.">{`Holidays in ${holidayYear}`}</PageTitle>
      {next && <p className="notice">Next holiday: {next.name} on {format.format(new Date(next.date))}.</p>} <div className="table-scroll">
        <table>
          <thead>
            <tr><th scope="col">Holiday</th><th scope="col">Date</th><th scope="col">Type</th></tr>
          </thead>
          <tbody>
            {holidays.map(holiday => (
              <tr key={holiday.date} className={holiday.date < today ? 'past-holiday' : holiday === next ? 'next-holiday' : undefined} aria-current={holiday === next ? 'true' : undefined}>
                <th scope="row">{holiday.name}{holiday === next ? ' (next)' : holiday.date < today ? ' (past)' : ''}</th>
                <td>{format.format(new Date(holiday.date))}</td>
                <td>{holiday.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="prose">The dates of Eid’l Fitr and Eid’l Adha are announced closer to the day. More local holidays can also be declared.</p>
      <p className="prose">Sources: <a href="https://www.officialgazette.gov.ph/2026/09/08/proclamation-no-1427-s-2026/">Proclamation No. 1427</a>, <a href="https://lawphil.net/statutes/repacts/ra1994/ra_7683_1994.html">Republic Act No. 7683</a> and <a href="https://lawphil.net/statutes/repacts/ra1992/ra_7448_1992.html">Republic Act No. 7448</a>.</p>
    </>
  )
}
