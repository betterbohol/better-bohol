import { PersonStanding } from 'lucide-react'
import { useRef, useState } from 'react'
import { savedSettings, saveSettings, switches, textSizes } from '../accessibility.js'
import { closeEvents } from './closeEvents.js'

export default function Accessibility({ open, onToggle }) {
  const button = useRef(null)
  const [settings, setSettings] = useState(savedSettings)
  const change = next => { setSettings(next); saveSettings(next) }

  return (
    <div className="accessibility" {...closeEvents(open, onToggle, button)}>
      <button ref={button} type="button" className="accessibility-button" aria-label="Accessibility" title="Accessibility" aria-expanded={open} aria-controls="accessibility-panel" onClick={() => onToggle(!open)}>
        <span className="accessibility-icon" aria-hidden="true"><PersonStanding size="1.4rem" /></span>
        <span className="accessibility-label notranslate" translate="no">Accessibility</span>
      </button>
      <div id="accessibility-panel" className="accessibility-panel" role="group" aria-labelledby="accessibility-title" hidden={!open}>
        <h2 id="accessibility-title">Accessibility</h2>
        <fieldset>
          <legend>Text size</legend>
          <div className="text-sizes">
            {textSizes.map(({ value, label }) => (
              <label key={label}>
                <input type="radio" name="text-size" checked={(settings.text ?? '') === value} onChange={() => change({ ...settings, text: value })} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {switches.map(({ name, label }) => (
          <label key={name} className="switch">
            <span>{label}</span>
            <input type="checkbox" role="switch" checked={Boolean(settings[name])} onChange={event => change({ ...settings, [name]: event.target.checked ? 'on' : '' })} />
          </label>
        ))}
        <button type="button" className="accessibility-reset" onClick={() => change({})}>Reset</button>
      </div>
    </div>
  )
}
