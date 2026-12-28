import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getDb, isSimulatingOffline, setOffline } from '../../core/db.js'
import { describeUser } from '../../core/permissions.js'
import * as auth from '../../core/services/authService.js'
import { useDb, useSession } from '../../shared/hooks.js'
import { createActions, navigation } from './nav.js'

// Layout choices are kept on this device.
function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  return [value, next => {
    setValue(next)
    window.localStorage.setItem(key, JSON.stringify(next))
  }]
}

export function useShell() {
  useDb()
  const user = useSession()
  const db = getDb()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [helping, setHelping] = useState(false)
  const [editingAccount, setEditingAccount] = useState(false)
  const [rail, setRail] = useStored('bb-admin-rail', false)
  const [compact, setCompact] = useStored('bb-admin-compact', false)
  const [closed, setClosed] = useStored('bb-admin-nav-closed', [])
  const main = useRef(null)
  const menu = useRef(null)
  const previous = useRef(pathname)

  // A new screen closes the menu and moves focus to the content.
  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    setOpen(false)
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const keys = event => {
      const command = event.ctrlKey || event.metaKey
      if (command && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!document.querySelector('dialog[open]')) setSearching(true)
        return
      }
      if (event.key === 'Escape' && open) {
        setOpen(false)
        menu.current?.focus()
        return
      }
      if (command || event.altKey || event.target.closest('input, textarea, select, [contenteditable="true"], dialog')) return
      if (event.key === '/') {
        const field = document.querySelector('#admin-main input[type="search"]')
        if (field) event.preventDefault()
        field?.focus()
      }
      if (event.key === '?') setHelping(true)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [open])

  useEffect(() => {
    if (open) document.querySelector('.side a')?.focus()
  }, [open])

  return {
    user, role: describeUser(user), main, menu, open, searching, setSearching, helping, setHelping, editingAccount, setEditingAccount, rail, compact, closed,
    nav: navigation(user, db),
    create: createActions(user, db),
    accounts: db.users.filter(item => item.status === 'active').map(item => ({ id: item.id, label: `${describeUser(item)} (${item.name.split(' ')[0]})` })),
    offline: isSimulatingOffline(),
    toggle: () => setOpen(current => !current),
    close: () => setOpen(false),
    toggleRail: () => setRail(!rail),
    toggleCompact: () => setCompact(!compact),
    toggleGroup: (label, isOpen) => setClosed(isOpen ? closed.filter(item => item !== label) : [...new Set([...closed, label])]),
    toggleOffline: () => setOffline(!isSimulatingOffline()),
    viewAs: id => auth.viewAs(id),
    signOut: async () => {
      await auth.signOut()
      navigate('/admin/login')
    },
  }
}
