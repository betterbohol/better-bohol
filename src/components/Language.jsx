import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { chooseLanguage, language, languages } from '../translate.js'

export default function Language() {
  const [value, setValue] = useState(language)
  return (
    <div className="language notranslate" translate="no">
      <select aria-label="Language" value={value} onChange={event => { if (chooseLanguage(event.target.value)) setValue(event.target.value) }}>
        {languages.map(({ code, name }) => <option key={code} value={code} lang={code}>{name}</option>)}
      </select>
      <ChevronDown size=".95rem" aria-hidden="true" />
    </div>
  )
}
