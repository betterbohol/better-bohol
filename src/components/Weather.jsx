import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSun, Moon, Sun } from 'lucide-react'
import { site } from '../site.js'
import { useApi } from '../useApi.js'

// Codes are explained at https://open-meteo.com/en/docs
function describe(code, isDay) {
  const clear = isDay ? Sun : Moon
  if (code === 0) return ['Clear skies', clear]
  if (code === 1) return ['Mostly clear', clear]
  if (code === 2) return ['Partly cloudy', isDay ? CloudSun : CloudMoon]
  if (code === 3) return ['Cloudy', Cloud]
  if (code === 45 || code === 48) return ['Foggy', CloudFog]
  if (code >= 51 && code <= 57) return ['Drizzle', CloudDrizzle]
  if (code >= 61 && code <= 67) return ['Rain', CloudRain]
  if (code >= 80 && code <= 82) return ['Rain showers', CloudRain]
  if (code >= 95) return ['Thunderstorm', CloudLightning]
  return ['', Cloud]
}

// Shows nothing when the weather cannot be loaded.
export default function Weather() {
  const { data } = useApi('/api/weather')
  if (!data) return null
  const [label, Icon] = describe(data.code, data.isDay)

  return (
    <div className="weather">
      <span className="weather-place">{site.weatherPlace}</span>
      <span className="weather-now">
        <Icon size="1.25rem" aria-hidden="true" />
        {data.temperature}°C {label}
      </span>
    </div>
  )
}
