import { useEffect, useState } from 'react'

const day = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'Asia/Manila' })
const time = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Manila' })

export default function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="clock notranslate" translate="no">
      <span className="clock-label">Philippine Standard Time</span>
      <span className="clock-now">{day.format(now)} {time.format(now)}</span>
    </div>
  )
}
