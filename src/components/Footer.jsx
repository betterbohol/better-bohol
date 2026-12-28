import { Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import logo from '../assets/logo-light.webp'
import { footerLinks, legalLinks, repository, site, socialLinks } from '../site.js'
import SocialIcon from './SocialIcon.jsx'

// The commit this version was built from, set in vite.config.js. Empty on a developer's computer.
const commit = import.meta.env.COMMIT_SHA

export default function Footer() {
  const socials = socialLinks.filter(link => link.url)

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-columns">
          <div className="footer-about">
            <Link className="footer-brand" to="/">
              <img src={logo} alt={site.name} width="600" height="100" />
            </Link>
            <p>{site.about}</p>
            <ul className="footer-contact">
              <li><MapPin size="1rem" aria-hidden="true" />{site.place}</li>
              {site.phone && <li><Phone size="1rem" aria-hidden="true" /><a href={`tel:${site.phone}`}>{site.phone}</a></li>}
              {site.email && <li><Mail size="1rem" aria-hidden="true" /><a href={`mailto:${site.email}`}>{site.email}</a></li>}
            </ul>

            {socials.length > 0 && (
              <>
                <h2 className="footer-label">Follow {site.name}</h2>
                <ul className="socials">
                  {socials.map(link => <li key={link.icon}><a href={link.url} aria-label={link.label}><SocialIcon name={link.icon} /></a></li>)}
                </ul>
              </>
            )}
          </div>

          {footerLinks.map(group => (
            <nav key={group.title} className="footer-links" aria-label={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map(link => (
                  <li key={link.label}>
                    {link.to ? <Link to={link.to}>{link.label}</Link> : <a href={link.url}>{link.label}</a>}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer-bottom">
          <nav aria-label="Legal">
            <span>© {new Date().getFullYear()} {site.name}</span>
            {legalLinks.map(link => <Link key={link.to} to={link.to}>{link.short}</Link>)}
          </nav>
          <p>
            Original content is under <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/">CC BY-NC-ND 4.0</a> unless otherwise stated.
            {' '}Weather data by <a href="https://open-meteo.com/">Open-Meteo.com</a>.
          </p>
          <p className="footer-version">
            Version{' '}
            <span className="notranslate" translate="no">
              {commit
                ? <a href={`${repository}/commit/${commit}`} target="_blank" rel="noopener noreferrer" aria-label={`${commit.slice(0, 7)}, see this commit on GitHub (opens in a new tab)`}>{commit.slice(0, 7)}</a>
                : 'dev'}
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}
