import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Maximize, Minus, Plus, RotateCcw } from 'lucide-react'
import { useEffect, useRef } from 'react'
// geoBoundaries, from NAMRIA, PSA and OCHA Philippines, CC BY 3.0 IGO. Simplified, so borders are approximate.
import boundaries from '../data/townBoundaries.json'

const normal = { color: '#12407f', weight: 1.25, fillColor: '#ffffff', fillOpacity: .75 }
const overStreets = { ...normal, fillColor: '#2f80c9', fillOpacity: .12 }
const chosen = { color: '#071a33', weight: 3, fillColor: '#ffc400', fillOpacity: .5 }

const still = () => document.documentElement.hasAttribute('data-still') || window.matchMedia('(prefers-reduced-motion: reduce)').matches

// "focus" is { name } of the town to show. A new object moves the map there again.
// "small" leaves out the buttons that a small map does not need.
// Import this file with lazy(), so the map loads only on the pages that use it.
export default function TownMap({ focus, onChoose, borders = true, markers = true, streets = false, small = false }) {
  const box = useRef(null)
  const frame = useRef(null)
  const map = useRef(null)
  const layers = useRef(null)
  const choose = useRef(onChoose)
  useEffect(() => { choose.current = onChoose })

  useEffect(() => {
    const leaflet = L.map(box.current, { zoomControl: false, scrollWheelZoom: false, minZoom: 8, maxZoom: 17, zoomSnap: .25 })
    map.current = leaflet
    // The mouse wheel scrolls the page until the visitor clicks the map.
    leaflet.on('focus', () => leaflet.scrollWheelZoom.enable()).on('blur', () => leaflet.scrollWheelZoom.disable())

    const areas = L.geoJSON(boundaries, {
      onEachFeature: ({ properties }, layer) => {
        layer.bindTooltip(properties.name, { sticky: true })
        layer.on('click', () => choose.current?.(properties.name))
      },
    })
    const points = L.layerGroup(boundaries.features.map(({ properties: { name, center } }) => L.marker(center, {
      keyboard: false, // The list next to the map does the same with a keyboard.
      icon: L.divIcon({ className: 'town-marker', html: name[0], iconSize: null }),
    }).bindTooltip(name).on('click', () => choose.current?.(name))))
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    })
    layers.current = { areas, points, tiles }
    leaflet.fitBounds(areas.getBounds())

    const resize = new window.ResizeObserver(() => leaflet.invalidateSize())
    resize.observe(box.current)
    return () => {
      resize.disconnect()
      leaflet.remove()
    }
  }, [])

  useEffect(() => {
    const { areas, points, tiles } = layers.current
    for (const [layer, shown] of [[areas, borders], [points, markers], [tiles, streets]]) {
      if (shown) layer.addTo(map.current)
      else layer.remove()
    }
  }, [borders, markers, streets])

  useEffect(() => {
    layers.current.areas.eachLayer(layer => {
      const active = layer.feature.properties.name === focus?.name
      layer.setStyle(active ? chosen : streets ? overStreets : normal)
      if (active) layer.bringToFront()
    })
  }, [focus, streets])

  useEffect(() => {
    if (!focus) return
    const town = layers.current.areas.getLayers().find(layer => layer.feature.properties.name === focus.name)
    map.current.invalidateSize()
    map.current.flyToBounds(town.getBounds(), { padding: small ? [16, 16] : [40, 40], maxZoom: 12, animate: !still(), duration: .8 })
  }, [focus, small])

  const reset = () => map.current.flyToBounds(layers.current.areas.getBounds(), { animate: !still(), duration: .8 })
  const fullScreen = () => document.fullscreenElement ? document.exitFullscreen() : frame.current.requestFullscreen()

  return (
    <div ref={frame} className={small ? 'town-map small notranslate' : 'town-map notranslate'} translate="no">
      <div ref={box} className="town-map-box" role="region" aria-label="Map of the cities and towns of Bohol" />
      <div className="map-buttons">
        <button type="button" aria-label="Zoom in" onClick={() => map.current.zoomIn(1)}><Plus size="1.1rem" aria-hidden="true" /></button>
        <button type="button" aria-label="Zoom out" onClick={() => map.current.zoomOut(1)}><Minus size="1.1rem" aria-hidden="true" /></button>
        {!small && <button type="button" aria-label="Show all of Bohol" onClick={reset}><RotateCcw size="1rem" aria-hidden="true" /></button>}
        {/* iPhones cannot show a part of a page in full screen. */}
        {!small && document.fullscreenEnabled && <button type="button" aria-label="Full screen" onClick={fullScreen}><Maximize size="1rem" aria-hidden="true" /></button>}
      </div>
    </div>
  )
}
