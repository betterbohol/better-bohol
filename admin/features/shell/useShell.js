import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAccountActions } from '../../../src/session.jsx'
import { getDb, isSimulatingOffline, setOffline } from '../../core/db.js'
import { countDrafts, DRAFT_DAYS, removeDrafts, stopKeeping } from '../../core/drafts.js'
import { useDb, useFeedback, useSession } from '../../shared/hooks.js'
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
  const clerk = useAccountActions()
  const { ask, toast } = useFeedback()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [helping, setHelping] = useState(false)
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

  async function signOut() {
    const { own, all } = countDrafts(user.id)
    const choice = own ? await ask({
      title: 'Keep your unsaved text?',
      text: `This browser keeps what you wrote and did not save. Other people who use this computer could read it. Text you keep is removed after ${DRAFT_DAYS} days.${all > own ? ' Removing it now also removes the unsaved text of other people here.' : ''}`,
      choices: [
        { value: 'stay', label: 'Stay signed in' },
        { value: 'remove', label: 'Remove it and sign out', tone: 'danger' },
        { value: 'keep', label: 'Keep it and sign out', tone: 'primary' },
      ],
    }) : 'keep'
    if (!['keep', 'remove'].includes(choice)) return
    if (choice === 'remove') {
      stopKeeping(true)
      removeDrafts()
    }
    try {
      await clerk.signOut({ redirectUrl: '/' })
    } catch {
      stopKeeping(false)
      toast('You are still signed in. Try to sign out again.', 'problem')
    }
  }

  return {
    signOut, user, main, menu, open, searching, setSearching, helping, setHelping, rail, compact, closed,
    nav: navigation(user, db),
    create: createActions(user, db),
    offline: isSimulatingOffline(),
    toggle: () => setOpen(current => !current),
    close: () => setOpen(false),
    toggleRail: () => setRail(!rail),
    toggleCompact: () => setCompact(!compact),
    toggleGroup: (label, isOpen) => setClosed(isOpen ? closed.filter(item => item !== label) : [...new Set([...closed, label])]),
    toggleOffline: () => setOffline(!isSimulatingOffline()),
  }
}
