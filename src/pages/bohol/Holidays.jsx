import PageTitle from '../../components/PageTitle.jsx'
import { holidays, holidayYear } from '../../data/bohol.js'

const format = new Intl.DateTimeFormat('en-PH', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Manila' })

export default function Holidays() {
  return (
    <>
      <PageTitle intro="National holidays and the ones only Bohol has.">{`Holidays in ${holidayYear}`}</PageTitle>
      <p className="prose" id="holidays-scroll-hint">On smaller screens, scroll sideways to read all columns. If using a keyboard, focus the table area and use the arrow keys.</p>
      <div className="table-scroll" role="region" aria-label="Holiday dates and types" aria-describedby="holidays-scroll-hint" tabIndex={0}>
        <table className="min-w-[28rem]">
          <thead>
            <tr><th scope="col">Holiday</th><th scope="col">Date</th><th scope="col">Type</th></tr>
          </thead>
          <tbody>
            {holidays.map(holiday => (
              <tr key={holiday.date}>
                <th scope="row">{holiday.name}</th>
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
