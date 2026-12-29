import { UserButton } from '@clerk/react'
import { ArrowRight, ChevronDown, Menu, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/logo.webp'
import { SignedIn, SignedOut } from '../session.jsx'
import { headerButton, menu, menuLinks, site } from '../site.js'
import Accessibility from './Accessibility.jsx'
import Clock from './Clock.jsx'
import { closeEvents } from './closeEvents.js'
import Language from './Language.jsx'
import Weather from './Weather.jsx'

// Wide screens show the full menu bar and open dropdowns on hover. Matches the breakpoint in index.css.
const wideScreen = window.matchMedia('(min-width: 79.01rem)')

function Dropdown({ item, open, onToggle }) {
  const { pathname } = useLocation()
  const button = useRef(null)
  const timer = useRef(null)
  const openedByHover = useRef(false)
  const id = `menu-${item.label.toLowerCase().replaceAll(' ', '-')}`
  const active = pathname === item.to || pathname.startsWith(`${item.to}/`) || (item.label === 'Bohol' && pathname.startsWith('/bohol/'))

  useEffect(() => () => clearTimeout(timer.current), [])

  // The short waits stop the menu from flickering while the mouse passes over it.
  const hover = (event, next) => {
    if (event.pointerType !== 'mouse' || !wideScreen.matches) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (next && !open) openedByHover.current = true
      onToggle(next)
    }, next ? 100 : 200)
  }
  const click = () => {
    clearTimeout(timer.current)
    // The mouse has just opened it, so the first click should not close it again.
    if (open && openedByHover.current) openedByHover.current = false
    else onToggle(!open)
  }
  const choose = () => {
    clearTimeout(timer.current)
    onToggle(false)
  }

  return (
    <div
      className="dropdown"
      onPointerEnter={event => hover(event, true)}
      onPointerLeave={event => hover(event, false)}
      {...closeEvents(open, onToggle, button)}
    >
      <button ref={button} type="button" translate="no" className={active ? 'nav-item notranslate active' : 'nav-item notranslate'} aria-expanded={open} aria-controls={id} onClick={click}>
        {item.label}
        <ChevronDown size=".95rem" aria-hidden="true" />
      </button>
      <div id={id} className="dropdown-panel" hidden={!open}>
        <div className="dropdown-groups">
          {item.groups.map(group => (
            <section key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.items.map(({ to, icon: Icon, label, text }) => (
                  <li key={to}>
                    <Link to={to} aria-current={pathname === to ? 'page' : undefined} onClick={choose}>
                      <span className="dropdown-icon"><Icon size="1.125rem" aria-hidden="true" /></span>
                      <span>
                        <strong>{label}</strong>
                        <small>{text}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {item.viewAll && (
          <Link className="dropdown-all" to={item.to} onClick={choose}>
            {item.viewAll}
            <ArrowRight size="1rem" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  )
}

// The bar looks the same in every language, so Google Translate skips the parts marked
// "notranslate". The dropdowns are translated.
export default function Header() {
  const location = useLocation()
  const header = useRef(null)
  const menuButton = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdown, setDropdown] = useState(null)
  const [scrolledDown, setScrolledDown] = useState(false)
  // The login page carries its own call to action; the header button would
  // only point at the page you are already on.
  const onLoginPage = location.pathname === '/login'

  const toggle = name => open => setDropdown(current => open ? name : current === name ? null : current)
  const close = () => { setMenuOpen(false); setDropdown(null) }
  useEffect(close, [location])
  useEffect(() => {
    const closeOutside = event => { if (!header.current.contains(event.target)) close() }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])
  // Hides the header while reading down the page and shows it again on the way up.
  useEffect(() => {
    let last = window.scrollY
    const update = () => {
      const now = window.scrollY
      if (now > 80 && Math.abs(now - last) < 8) return
      setScrolledDown(now > 80 && now > last)
      last = now
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header className={scrolledDown && !menuOpen && !dropdown ? 'site-header away' : 'site-header'} ref={header} onKeyDown={event => {
      if (event.key !== 'Escape' || !menuOpen) return
      close()
      menuButton.current.focus()
    }}>
      <div className="container">
        <Link className="brand" to="/">
          <img src={logo} alt={site.name} width="1200" height="199" />
        </Link>
        <button ref={menuButton} type="button" translate="no" className="menu-button notranslate" aria-expanded={menuOpen} aria-controls="site-menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size="1.1rem" aria-hidden="true" /> : <Menu size="1.1rem" aria-hidden="true" />}
          Menu
        </button>
        {/* Small screens open all of this with the Menu button. Wide screens show it in the bar. */}
        <div id="site-menu" className={menuOpen ? 'header-menu open' : 'header-menu'}>
          <nav className="site-menu" aria-label="Main">
            {menu.map(item => item.groups
              ? <Dropdown key={item.to} item={item} open={dropdown === item.to} onToggle={toggle(item.to)} />
              : <NavLink key={item.to} translate="no" className="nav-item notranslate" to={item.to} end={item.to === '/'}>{item.label}</NavLink>)}
            <NavLink translate="no" className="nav-item nav-search notranslate" to="/search">
              Search
              <Search size=".95rem" aria-hidden="true" />
            </NavLink>
            {/* Small screens show the button here instead of in the bar. */}
            {!onLoginPage && (
              <SignedOut>
                <Link translate="no" className="nav-item nav-button notranslate" to={headerButton.to}>
                  {headerButton.label}
                  <ArrowRight size="1rem" aria-hidden="true" />
                </Link>
              </SignedOut>
            )}
          </nav>
          <div className="header-tools">
            {menuLinks.map(({ to, label }) => <Link key={to} translate="no" className="menu-link notranslate" to={to}>{label}</Link>)}
            <Language />
            <Accessibility open={dropdown === 'accessibility'} onToggle={toggle('accessibility')} />
          </div>
        </div>
        <div className="header-info">
          <Weather />
          <Clock />
          {/* The signed-in user's avatar replaces the Login button. */}
          <SignedIn>
            <span className="header-account"><UserButton /></span>
          </SignedIn>
        </div>
        {!onLoginPage && (
          <SignedOut>
            <Link translate="no" className="button notranslate" to={headerButton.to}>{headerButton.label}</Link>
          </SignedOut>
        )}
      </div>
    </header>
  )
}
