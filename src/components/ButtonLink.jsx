import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

// A link that looks like a button. Use it for every button that opens a page.
export default function ButtonLink({ to, children }) {
  return (
    <Link className="button" to={to}>
      {children}
      <ChevronRight size="1.125rem" aria-hidden="true" />
    </Link>
  )
}
