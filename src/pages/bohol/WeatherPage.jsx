import PageTitle from '../../components/PageTitle.jsx'
import { site } from '../../site.js'
import { useApi } from '../../useApi.js'
import { describeWeather } from '../../weather.js'

function Conditions() {
  const { data, loading } = useApi('/api/weather')
  if (loading) return <p role="status">Loading weather…</p>
  if (!data) return <p className="notice" role="status">The weather could not be loaded. Try again in a few minutes.</p>
  const [label, Icon] = describeWeather(data.code, data.isDay)
  return (
    <div className="weather-card">
      <Icon size="3.5rem" aria-hidden="true" />
      <p><span>{site.weatherPlace}</span><strong>{data.temperature}°C</strong>{label}</p>
    </div>
  )
}

export default function WeatherPage() {
  return (
    <>
      <PageTitle intro={`Current conditions in ${site.weatherPlace}.`}>Weather</PageTitle>
      <Conditions />
      <p className="prose">For forecasts, storm signals and warnings, always follow <a href="https://www.pagasa.dost.gov.ph">PAGASA</a>, the national weather bureau. The conditions above come from <a href="https://open-meteo.com/">Open-Meteo.com</a>.</p>
    </>
  )
}
