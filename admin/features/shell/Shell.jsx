// Sidebar, header and the space the screens sit in.
import {
  ChevronDown, ChevronLeft, Globe, Keyboard, LogOut, Menu as MenuIcon, PanelLeftClose, PanelLeftOpen, Plus, Rows3, Search, WifiOff, X,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import logo from '../../../src/assets/logo.webp'
import Menu from '../../shared/Menu.jsx'
import Palette from './Palette.jsx'
import { useShell } from './useShell.js'
import './Shell.css'

const shortcuts = [['Ctrl K', 'Find a page or record'], ['Ctrl S', 'Save the open draft'], ['/', 'Search this list'], ['?', 'Show this list']]

function Shortcuts({ close }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className="adm dialog" aria-labelledby="shortcuts-title" onClose={close}>
      <h2 id="shortcuts-title">Keyboard shortcuts</h2>
      <dl className="shortcuts">{shortcuts.map(([key, text]) => <div key={key}><dt><kbd>{key}</kbd></dt><dd>{text}</dd></div>)}</dl>
      <div className="dialog-actions"><button type="button" className="btn" onClick={() => ref.current.close()}>Close</button></div>
    </dialog>
  )
}

export default function Shell() {
  const shell = useShell()
  const { rail, trail, user } = shell
  const parent = trail.at(-2)

  return (
    <div className="shell" data-rail={rail || undefined} data-compact={shell.compact || undefined}>
      <a className="skip-link" href="#admin-main" onClick={event => { event.preventDefault(); shell.main.current.focus() }}>Skip to main content</a>

      <header className="topbar">
        <button ref={shell.menu} type="button" className="icon-btn menu-toggle" aria-label={shell.open ? 'Close menu' : 'Open menu'} aria-expanded={shell.open} aria-controls="admin-menu" onClick={shell.toggle}>
          {shell.open ? <X size={20} aria-hidden="true" /> : <MenuIcon size={20} aria-hidden="true" />}
        </button>
        {parent && <Link className="up" to={parent.to}><ChevronLeft size={16} aria-hidden="true" />{parent.label}</Link>}
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol>
            {trail.map((crumb, index) => (
              <li key={index}>{crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page" title={crumb.label}>{crumb.label}</span>}</li>
            ))}
          </ol>
        </nav>
        <button type="button" className="search-trigger" aria-keyshortcuts="Control+K Meta+K" onClick={() => shell.setSearching(true)}>
          <Search size={16} aria-hidden="true" /><span>Search<span className="visually-hidden"> content, reports, people</span></span><kbd aria-hidden="true">Ctrl K</kbd>
        </button>
        <div className="demo-tools">
          <span className="tag">Prototype, sample data</span>
          <label className="view-as">
            <span>View as</span>
            <select value={user.id} onChange={event => shell.viewAs(event.target.value)}>
              {shell.accounts.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>
        <Menu
          label={`Account menu for ${user.name}`}
          className="account"
          trigger={<><span className="avatar" aria-hidden="true">{user.name.charAt(0)}</span><ChevronDown size={14} aria-hidden="true" /></>}
          heading={<><strong>{user.name}</strong><span className="help">{shell.role}</span><span className="help">{user.email}</span></>}
          groups={[
            [
              { label: 'Compact lists', icon: Rows3, checked: shell.compact, onSelect: shell.toggleCompact },
              { label: 'Pretend to be offline', icon: WifiOff, checked: shell.offline, onSelect: shell.toggleOffline },
              { label: 'Keyboard shortcuts', icon: Keyboard, onSelect: () => shell.setHelping(true) },
            ],
            [{ label: 'Sign out', icon: LogOut, onSelect: shell.signOut }],
          ]}
        />
      </header>

      <aside id="admin-menu" className={`side ${shell.open ? 'open' : ''}`}>
        <Link className="brand" to="/admin" onClick={shell.close}><img src={logo} alt="Better Bohol admin" /></Link>
        {shell.create.length > 0 && (
          <Menu
            label="Create new"
            align="start"
            className="create"
            trigger={<><Plus size={18} aria-hidden="true" /><span className="label">Create new</span><ChevronDown className="label" size={14} aria-hidden="true" /></>}
            groups={[shell.create]}
          />
        )}
        <nav aria-label="Admin">
          {shell.nav.map(group => (
            <details key={group.label} open={rail || !shell.closed.includes(group.label)} onToggle={event => !rail && shell.toggleGroup(group.label, event.currentTarget.open)}>
              <summary>{group.label}<ChevronDown size={14} aria-hidden="true" /></summary>
              <ul>
                {group.items.map(item => (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.to === '/admin'} title={rail ? item.label : undefined} onClick={shell.close}>
                      <item.icon size={18} aria-hidden="true" />
                      <span className="label">{item.label}</span>
                      {item.badge > 0 && <span className="count">{item.badge}<span className="visually-hidden"> waiting</span></span>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
        <div className="side-foot">
          <NavLink to="/admin/site" title={rail ? 'Public site preview' : undefined} onClick={shell.close}><Globe size={18} aria-hidden="true" /><span className="label">Public site</span></NavLink>
          <button type="button" className="collapse" aria-pressed={rail} title={rail ? 'Expand menu' : 'Collapse menu'} aria-label="Icons only" onClick={shell.toggleRail}>
            {rail ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
          </button>
        </div>
      </aside>
      {shell.open && <button type="button" className="scrim" aria-label="Close menu" onClick={shell.close} />}

      <main id="admin-main" ref={shell.main} tabIndex={-1}>
        {shell.offline && (
          <div className="banner problem" role="alert">
            <p>Pretending to be offline. Saving fails, and your text stays on this device.</p>
            <button type="button" className="btn" onClick={shell.toggleOffline}>Go back online</button>
          </div>
        )}
        <Outlet />
      </main>

      {shell.searching && <Palette nav={shell.nav} create={shell.create} close={() => shell.setSearching(false)} />}
      {shell.helping && <Shortcuts close={() => shell.setHelping(false)} />}
    </div>
  )
}
