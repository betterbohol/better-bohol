import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/logo.webp'
import { headerButton, menu, site } from '../site.js'
import ButtonLink from './ButtonLink.jsx'
import Clock from './Clock.jsx'
import Weather from './Weather.jsx'

function Dropdown({ item, open, onToggle }) {
  const { pathname } = useLocation()
  const button = useRef(null)
  const id = `menu-${item.label.toLowerCase().replaceAll(' ', '-')}`
  const active = pathname === item.to || pathname.startsWith(`${item.to}/`)

  return (
    <div
      className="dropdown"
      onKeyDown={event => {
        if (event.key !== 'Escape' || !open) return
        event.stopPropagation() // Close only the dropdown, not the phone menu around it.
        onToggle(false)
        button.current.focus()
      }}
      onBlur={event => {
        const next = event.relatedTarget
        if (open && next && !event.currentTarget.contains(next)) onToggle(false)
      }}
    >
      <button ref={button} type="button" className={active ? 'nav-item active' : 'nav-item'} aria-expanded={open} aria-controls={id} onClick={() => onToggle(!open)}>
        {item.label}
        <ChevronDown size="1.125rem" aria-hidden="true" />
      </button>
      <ul id={id} hidden={!open}>
        {item.children.map(child => <li key={child.to}><Link to={child.to} onClick={() => onToggle(false)}>{child.label}</Link></li>)}
      </ul>
    </div>
  )
}

export default function Header() {
  const location = useLocation()
  const header = useRef(null)
  const menuButton = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdown, setDropdown] = useState(null)

  const close = () => { setMenuOpen(false); setDropdown(null) }
  useEffect(close, [location])
  useEffect(() => {
    const closeOutside = event => { if (!header.current.contains(event.target)) setDropdown(null) }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  return (
    <header className="site-header" ref={header} onKeyDown={event => {
      if (event.key !== 'Escape' || !menuOpen) return
      close()
      menuButton.current.focus()
    }}>
      <div className="container">
        <Link className="brand" to="/">
          <img src={logo} alt={site.name} width="1200" height="199" />
        </Link>
        <button ref={menuButton} type="button" className="menu-button" aria-expanded={menuOpen} aria-controls="site-menu" onClick={() => setMenuOpen(!menuOpen)}>
          Menu
          <ChevronDown size="1.25rem" aria-hidden="true" />
        </button>
        <div id="site-menu" className={menuOpen ? 'site-menu open' : 'site-menu'}>
          <nav aria-label="Main">
            {menu.map(item => item.children
              ? <Dropdown key={item.to} item={item} open={dropdown === item.to} onToggle={open => setDropdown(open ? item.to : null)} />
              : <NavLink key={item.to} className="nav-item" to={item.to} end={item.to === '/'}>{item.label}</NavLink>)}
          </nav>
          <div className="header-info">
            <Weather />
            <Clock />
          </div>
          <ButtonLink to={headerButton.to}>{headerButton.label}</ButtonLink>
        </div>
      </div>
    </header>
  )
}
