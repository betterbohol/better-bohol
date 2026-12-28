import { useState } from 'react'
import PageTitle from '../../components/PageTitle.jsx'

const map = 'https://www.openstreetmap.org/export/embed.html?bbox=123.68%2C9.45%2C124.68%2C10.25&layer=mapnik'

export default function BoholMap() {
  const [shown, setShown] = useState(false)
  return (
    <>
      <PageTitle intro="Zoom and move around the province.">Map of Bohol</PageTitle>
      {/* Loads only when asked, because OpenStreetMap then sees the visitor's IP address. The privacy policy says so. */}
      {shown
        ? <iframe className="map" title="Map of Bohol" src={map} />
        : (
          <div className="map">
            <p>The map comes from OpenStreetMap, which will receive your IP address and may set a cookie.</p>
            <button type="button" className="button" onClick={() => setShown(true)}>Show the map</button>
          </div>
        )}
      <p><a href="https://www.openstreetmap.org/#map=10/9.85/124.18">Open the map on OpenStreetMap</a>. Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</p>
    </>
  )
}
