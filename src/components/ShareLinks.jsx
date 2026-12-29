import { useEffect, useState } from 'react'
import { Copy, Share2 } from 'lucide-react'

export default function ShareLinks({ title, path }) {
  const url = new URL(path, window.location.origin).href
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (feedback !== 'copied') return
    const timer = setTimeout(() => setFeedback(''), 3000)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setFeedback('copied')
    } catch {
      setFeedback('manual')
    }
  }

  async function share() {
    setFeedback('')
    try {
      await navigator.share({ title, url })
    } catch (error) {
      if (error.name !== 'AbortError') await copyLink()
    }
  }

  return (
    <div className="share-links">
      {navigator.share && (
        <button type="button" onClick={share}>
          <Share2 size={16} aria-hidden="true" /> Share<span className="visually-hidden"> {title}</span>
        </button>
      )}
      <button type="button" onClick={copyLink}>
        <Copy size={16} aria-hidden="true" /> Copy link<span className="visually-hidden"> to {title}</span>
      </button>
      <span role="status">
        {feedback === 'copied' && 'Link copied'}
        {feedback === 'manual' && 'Select the link below to copy it manually.'}
      </span>
      {feedback === 'manual' && (
        <input readOnly aria-label={`Link to ${title}`} value={url} onFocus={event => event.target.select()} />
      )}
    </div>
  )
}
