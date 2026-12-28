import { Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import logo from '../assets/logo-light.webp'
import { footerLinks, site, socialLinks } from '../site.js'
import SocialIcon from './SocialIcon.jsx'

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

            <h2 id="updates-title">Want to hear what’s happening in Bohol?</h2>
            <p id="updates-note">Email updates are not open yet. For now, read the <Link to="/news">latest news</Link>.</p>
            {/* Turn this on once there is a service to store addresses and send the emails. */}
            <form className="subscribe" aria-labelledby="updates-title" aria-describedby="updates-note">
              <fieldset disabled>
                <input type="email" placeholder="Your email address" aria-label="Your email address" />
                <button type="submit">Subscribe</button>
              </fieldset>
            </form>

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
            <nav key={group.title} aria-label={group.title}>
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
          <span>© {new Date().getFullYear()} {site.name}</span>
          <span>Weather data by <a href="https://open-meteo.com/">Open-Meteo.com</a></span>
        </div>
      </div>
    </footer>
  )
}
