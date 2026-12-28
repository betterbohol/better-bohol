import PageTitle from '../../components/PageTitle.jsx'

export default function Forex() {
  return (
    <>
      <PageTitle intro="Official peso exchange rates.">Forex</PageTitle>
      <p className="notice">Daily rates are not shown here yet.</p>
      <p className="prose">The Bangko Sentral ng Pilipinas publishes the official reference rates every working day. Banks and money changers set their own rates, so compare before you exchange.</p>
      <p><a href="https://www.bsp.gov.ph/SitePages/Statistics/ExchangeRate.aspx">See today’s rates from the BSP</a></p>
    </>
  )
}
