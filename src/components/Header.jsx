import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/logo.webp'
import { headerButton, menu, site } from '../site.js'
import { language } from '../translate.js'
import Accessibility from './Accessibility.jsx'
import Clock from './Clock.jsx'
import { closeEvents } from './closeEvents.js'
import Language from './Language.jsx'
import Weather from './Weather.jsx'

// Wide screens show the full menu bar and open dropdowns on hover. Matches the breakpoint in index.css.
const wideScreen = window.matchMedia('(min-width: 75.01rem)')

function Dropdown({ item, open, onToggle }) {
  const { pathname } = useLocation()
  const button = useRef(null)
  const timer = useRef(null)
  const openedByHover = useRef(false)
  const id = `menu-${item.label.toLowerCase().replaceAll(' ', '-')}`
  const active = pathname === item.to || pathname.startsWith(`${item.to}/`)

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
      <button ref={button} type="button" className={active ? 'nav-item active' : 'nav-item'} aria-expanded={open} aria-controls={id} onClick={click}>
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

export default function Header() {
  const location = useLocation()
  const header = useRef(null)
  const menuButton = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdown, setDropdown] = useState(null)
  const [scrolledDown, setScrolledDown] = useState(false)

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

  // Translated menu words can be long, so the menu then gets a row of its own.
  const classes = ['site-header', language !== 'en' && 'two-rows', scrolledDown && !menuOpen && !dropdown && 'away']

  return (
    <header className={classes.filter(Boolean).join(' ')} ref={header} onKeyDown={event => {
      if (event.key !== 'Escape' || !menuOpen) return
      close()
      menuButton.current.focus()
    }}>
      <div className="container">
        <Link className="brand" to="/">
          <img src={logo} alt={site.name} width="1200" height="199" />
        </Link>
        <button ref={menuButton} type="button" className="menu-button" aria-label="Menu" aria-expanded={menuOpen} aria-controls="site-menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size="1.35rem" aria-hidden="true" /> : <Menu size="1.35rem" aria-hidden="true" />}
        </button>
        <nav id="site-menu" className={menuOpen ? 'site-menu open' : 'site-menu'} aria-label="Main">
          {menu.map(item => item.groups
            ? <Dropdown key={item.to} item={item} open={dropdown === item.to} onToggle={toggle(item.to)} />
            : <NavLink key={item.to} className="nav-item" to={item.to} end={item.to === '/'}>{item.label}</NavLink>)}
          {/* Small screens show the button here instead of in the bar. */}
          <Link className="nav-item nav-button" to={headerButton.to}>
            {headerButton.label}
            <ArrowRight size="1rem" aria-hidden="true" />
          </Link>
        </nav>
        <div className="header-info">
          <div className="header-tools">
            <Language />
            <Accessibility open={dropdown === 'accessibility'} onToggle={toggle('accessibility')} />
          </div>
          <Weather />
          <Clock />
        </div>
        <Link className="button" to={headerButton.to}>{headerButton.label}</Link>
      </div>
    </header>
  )
}
