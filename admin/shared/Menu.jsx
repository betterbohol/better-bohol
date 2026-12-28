// A button that opens a list of actions. The browser's popover handles Escape and clicks outside.
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

// groups: [[{ label, icon, to, onSelect, danger, checked, disabled }]]. Empty groups are skipped.
export default function Menu({ label, trigger, className = 'icon-btn', align = 'end', heading, groups }) {
  const id = useId()
  const button = useRef(null)
  const panel = useRef(null)
  const [open, setOpen] = useState(false)
  const shown = groups.map(group => group.filter(Boolean)).filter(group => group.length)

  function place(event) {
    if (event.newState !== 'open') return
    const box = button.current.getBoundingClientRect()
    const { style } = panel.current
    style.top = `${box.bottom + 6}px`
    style.bottom = 'auto'
    style.left = align === 'end' ? 'auto' : `${box.left}px`
    style.right = align === 'end' ? `${Math.max(8, document.documentElement.clientWidth - box.right)}px` : 'auto'
  }

  function toggled(event) {
    const isOpen = event.newState === 'open'
    setOpen(isOpen)
    if (!isOpen) return
    // Open upwards when there is no room below.
    if (panel.current.getBoundingClientRect().bottom > window.innerHeight - 8) {
      panel.current.style.top = 'auto'
      panel.current.style.bottom = `${Math.max(8, window.innerHeight - button.current.getBoundingClientRect().top + 6)}px`
    }
    // Keep the whole menu on screen on phones.
    const box = panel.current.getBoundingClientRect()
    if (box.left < 8) Object.assign(panel.current.style, { left: '8px', right: 'auto' })
    panel.current.querySelector('[role^="menuitem"]')?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (!open) return
    const close = event => !panel.current?.contains(event.target) && panel.current?.hidePopover()
    window.addEventListener('scroll', close, true)
    return () => window.removeEventListener('scroll', close, true)
  }, [open])

  function move(event) {
    const items = [...panel.current.querySelectorAll('[role^="menuitem"]:not(:disabled)')]
    const at = items.indexOf(document.activeElement)
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[event.key]
    if (event.key === 'Tab') panel.current.hidePopover()
    if (next === undefined) return
    event.preventDefault()
    items.at(next % items.length).focus()
  }

  const choose = item => {
    panel.current.hidePopover()
    item.onSelect?.()
  }

  if (!shown.length) return null
  return (
    <>
      <button ref={button} type="button" className={className} popoverTarget={id} aria-haspopup="menu" aria-expanded={open} aria-label={label}>{trigger}</button>
      <div ref={panel} id={id} popover="auto" role="menu" aria-label={label} className="menu" onBeforeToggle={place} onToggle={toggled} onKeyDown={move}>
        {heading && <div className="menu-heading">{heading}</div>}
        {shown.map((group, index) => (
          <div key={index} role="group" className="menu-group">
            {group.map(item => {
              const Icon = item.icon
              const inside = <>{Icon && <Icon size={16} aria-hidden="true" />}<span>{item.label}</span></>
              if (item.to) return <Link key={item.label} role="menuitem" to={item.to} onClick={() => choose(item)}>{inside}</Link>
              return (
                <button key={item.label} type="button" role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'} aria-checked={item.checked}
                  className={item.danger ? 'danger' : ''} disabled={item.disabled} onClick={() => choose(item)}>
                  {inside}{item.checked && <span className="menu-on">On</span>}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </>
  )
}
