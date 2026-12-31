import { Link, useLocation } from 'react-router-dom'; import { site } from '../site.js'

// React moves <title> into the document head.
export default function PageTitle({ children, intro }) { const { pathname } = useLocation(); const parts = pathname.split('/').filter(Boolean);
  return (
    <>
      <title>{`${children} | ${site.name}`}</title>
      {parts.length > 0 && <nav aria-label="Breadcrumb" className="breadcrumbs"><ol><li><Link to="/">Home</Link></li>{parts.slice(0, -1).map((part, index) => <li key={part}><Link to={'/' + parts.slice(0, index + 1).join('/')}>{part.replaceAll('-', ' ')}</Link></li>)}<li aria-current="page">{children}</li></ol></nav>} <h1>{children}</h1>
      {intro && <p className="intro">{intro}</p>}
    </>
  )
}
