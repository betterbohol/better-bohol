import { site } from '../site.js'
import { useApi } from '../useApi.js'
import { describeWeather } from '../weather.js'

// Shows nothing when the weather cannot be loaded.
export default function Weather() {
  const { data } = useApi('/api/weather')
  if (!data) return null
  const [label, Icon] = describeWeather(data.code, data.isDay)

  return (
    <div className="weather notranslate" translate="no">
      <span className="weather-place">{site.weatherPlace}</span>
      <span className="weather-now">
        <Icon size="1.25rem" aria-hidden="true" />
        {data.temperature}°C {label}
      </span>
    </div>
  )
}
