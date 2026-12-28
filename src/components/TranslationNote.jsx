import { useEffect, useState } from 'react'
import { language, startTranslation } from '../translate.js'

// Starts the translation and says that a machine made it. Shows nothing in English.
export default function TranslationNote() {
  const [failed, setFailed] = useState(false)
  useEffect(() => startTranslation(() => setFailed(true)), [])
  if (language === 'en') return null
  return (
    <p className="translation-note" role="status">
      {failed
        ? <span key="failed">The translation could not be loaded, so this page is in English.</span>
        : <span key="note">Translated by Google. It may contain mistakes. For anything important, choose English to read the original.</span>}
    </p>
  )
}
