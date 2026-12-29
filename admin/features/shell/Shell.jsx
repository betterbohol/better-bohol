// Sidebar, header and the space the screens sit in.
import {
  ChevronDown, Keyboard, LogOut, Menu as MenuIcon, PanelLeftClose, PanelLeftOpen, Rows3, Search, UserCog, WifiOff, X,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import logo from '../../../src/assets/logo.webp'
import { useAccount } from '../../../src/account.js'
import { errorFor } from '../../../src/data/errors.js'
import { signInAvailable, useAccountActions, useProfile, useSession as useClerkSession } from '../../../src/session.jsx'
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

// The dashboard still works without the backend, so this only says that the account is not in it.
function AccountNotice() {
  const { code, clerkId, save } = useAccount()
  const { getToken } = useClerkSession()
  if (!code) return null
  return (
    <div className="banner problem" role="alert">
      <p>{code === 409
        ? 'Your account could not be saved: this email address already belongs to another account.'
        : `Your account could not be saved. ${errorFor(code).text}`}</p>
      {code !== 409 && <button type="button" className="btn" onClick={() => save(clerkId, getToken)}>Try again</button>}
    </div>
  )
}

export default function Shell() {
  const shell = useShell()
  const { rail, user } = shell
  const { user: account } = useProfile()
  const clerk = useAccountActions()

  return (
    <div className="shell" data-rail={rail || undefined} data-compact={shell.compact || undefined}>
      <a className="skip-link" href="#admin-main" onClick={event => { event.preventDefault(); shell.main.current.focus() }}>Skip to main content</a>

      <header className="topbar">
        <button ref={shell.menu} type="button" className="icon-btn menu-toggle" aria-label={shell.open ? 'Close menu' : 'Open menu'} aria-expanded={shell.open} aria-controls="admin-menu" onClick={shell.toggle}>
          {shell.open ? <X size={20} aria-hidden="true" /> : <MenuIcon size={20} aria-hidden="true" />}
        </button>
        <button type="button" className="search-trigger" aria-keyshortcuts="Control+K Meta+K" onClick={() => shell.setSearching(true)}>
          <Search size={16} aria-hidden="true" /><span>Search<span className="visually-hidden"> content, reports, people</span></span><kbd aria-hidden="true">Ctrl K</kbd>
        </button>
        {/* One menu for the account in Clerk and the choices kept in this browser. */}
        <Menu
          label="Account and options"
          className="account"
          trigger={account?.imageUrl ? <img src={account.imageUrl} alt="" width="34" height="34" /> : <span aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>}
          heading={<><strong>{user.name}</strong>{user.email !== user.name && <span className="help">{user.email}</span>}</>}
          groups={[
            [signInAvailable && { label: 'Manage account', icon: UserCog, onSelect: () => clerk.openUserProfile() }],
            [
              { label: 'Compact lists', icon: Rows3, checked: shell.compact, onSelect: shell.toggleCompact },
              import.meta.env.DEV && { label: 'Pretend to be offline', icon: WifiOff, checked: shell.offline, onSelect: shell.toggleOffline },
              { label: 'Keyboard shortcuts', icon: Keyboard, onSelect: () => shell.setHelping(true) },
            ],
            [signInAvailable && { label: 'Sign out', icon: LogOut, onSelect: () => clerk.signOut({ redirectUrl: '/' }) }],
          ]}
        />
      </header>

      <aside id="admin-menu" className={`side ${shell.open ? 'open' : ''}`}>
        <div className="side-head">
          <Link className="brand" to="/admin" onClick={shell.close}><img src={logo} alt="Better Bohol admin" /></Link>
          <button type="button" className="collapse" aria-pressed={rail} title={rail ? 'Expand menu' : 'Collapse menu'} aria-label="Icons only" onClick={shell.toggleRail}>
            {rail ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
          </button>
        </div>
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
                    </NavLink>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
      </aside>
      {shell.open && <button type="button" className="scrim" aria-label="Close menu" onClick={shell.close} />}

      <main id="admin-main" ref={shell.main} tabIndex={-1}>
        {shell.offline && (
          <div className="banner problem" role="alert">
            <p>Pretending to be offline. Saving fails, and your text stays on this device.</p>
            <button type="button" className="btn" onClick={shell.toggleOffline}>Go back online</button>
          </div>
        )}
        <AccountNotice />
        <Outlet />
      </main>

      {shell.searching && <Palette nav={shell.nav} create={shell.create} close={() => shell.setSearching(false)} />}
      {shell.helping && <Shortcuts close={() => shell.setHelping(false)} />}
    </div>
  )
}
