import { useEffect, useState } from 'react'

// The id of the section being read, to mark it in a list of contents. The sections are the
// direct children of the element in "container". It looks again when "changed" changes.
export function useActiveSection(container, changed) {
  const [active, setActive] = useState(null)
  useEffect(() => {
    const update = () => {
      const visible = [...container.current.children].filter(section => section.id && !section.hidden)
      const current = visible.findLast(section => section.getBoundingClientRect().top <= 160) ?? visible[0]
      if (current) setActive(current.id)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [container, changed])
  return active
}
