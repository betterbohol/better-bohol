import { useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import ErrorBoundary from './ErrorBoundary.jsx'
import Footer from './Footer.jsx'
import Header from './Header.jsx'
import TranslationNote from './TranslationNote.jsx'
import UpdatesPopup from './UpdatesPopup.jsx'

export default function Layout() {
  const { hash, key } = useLocation()
  const navigation = useNavigationType()
  const main = useRef(null)

  // The key changes on every visit, so choosing the current page's link also scrolls.
  useEffect(() => {
    const firstPage = key === 'default'
    if (navigation === 'POP' && !firstPage) return // The browser restores the position on Back and Forward.
    if (!firstPage) main.current.focus({ preventScroll: true })
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else if (!firstPage) window.scrollTo(0, 0)
  }, [hash, key, navigation])

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header />
      <TranslationNote />
      <main ref={main} id="main" className="container" tabIndex={-1}>
        <ErrorBoundary key={key}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
      <UpdatesPopup />
    </>
  )
}
