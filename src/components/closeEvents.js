// Closes a panel in the header with Escape, or when the focus moves out of it.
export const closeEvents = (open, onToggle, button) => ({
  onKeyDown: event => {
    if (event.key !== 'Escape' || !open) return
    event.stopPropagation() // Close only this panel, not the phone menu around it.
    onToggle(false)
    button.current.focus()
  },
  onBlur: event => {
    const next = event.relatedTarget
    if (open && next && !event.currentTarget.contains(next)) onToggle(false)
  },
})
