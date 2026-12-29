import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { mayShow, pauseUpdates, stopUpdates } from '../updatesMemory.js'

const updatesOpen = false // Turn this on once there is a service to store addresses and send the emails.

const randomDelay = () => (15 + Math.random() * 30) * 1000 // 15 to 45 seconds

// Not while the visitor is typing, is in another tab, or is on a page where it would be in the way.
const badMoment = () => document.hidden
  || document.activeElement?.matches('input, textarea, select')
  || /^\/(legal|login|contact)\b/.test(window.location.pathname)

// Appears once at a random moment, then not again for 30 days.
export default function UpdatesPopup() {
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)

  useEffect(() => {
    if (!updatesOpen) return
    let timer
    const wait = () => { timer = setTimeout(tryToOpen, randomDelay()) }
    function tryToOpen() {
      if (!mayShow()) return
      if (badMoment()) wait()
      else if (pauseUpdates()) setOpen(true) // Stays closed if the browser cannot remember it.
    }
    if (mayShow()) wait()
    return () => clearTimeout(timer)
  }, [])

  // showModal blocks the page behind, keeps the focus inside and closes with Escape.
  useEffect(() => { if (open) dialog.current.showModal() }, [open])

  if (!open) return null
  const close = () => dialog.current.close()
  return (
    <dialog
      ref={dialog}
      className="updates-popup"
      aria-labelledby="popup-title"
      aria-describedby="popup-note"
      onClose={() => setOpen(false)}
      onClick={event => { if (event.target === event.currentTarget) close() }} // the area around the box
    >
      <div className="popup-box">
        <button type="button" className="popup-close" aria-label="Close" onClick={close}>
          <X size="1.25rem" aria-hidden="true" />
        </button>
        <h2 id="popup-title">Want to hear what’s happening in Bohol?</h2>
        <p id="popup-note">Email updates are not open yet. For now, read the <Link to="/news" onClick={close}>latest news</Link>.</p>
        <form className="subscribe" aria-labelledby="popup-title" aria-describedby="popup-note">
          <fieldset disabled>
            <input type="email" placeholder="Your email address" aria-label="Your email address" />
            <button type="submit">Subscribe</button>
          </fieldset>
        </form>
        <button type="button" className="popup-stop" onClick={() => { stopUpdates(); close() }}>Don’t show this again</button>
      </div>
    </dialog>
  )
}
