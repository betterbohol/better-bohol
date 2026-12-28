import { Link } from 'react-router-dom'
import LegalPage from '../components/LegalPage.jsx'
import { site } from '../site.js'

// Update this page before adding anything that stores data in the visitor's browser.
const sections = [
  {
    title: 'At a glance',
    body: (
      <dl className="legal-list">
        <div><dt>Security checks</dt><dd>Only when needed</dd></div>
        <div><dt>Translation</dt><dd>Only if you choose another language</dd></div>
        <div><dt>Language and accessibility</dt><dd>Remembered in your browser</dd></div>
        <div><dt>Email updates message</dt><dd>Remembered in your browser</dd></div>
        <div><dt>Visitor statistics</dt><dd>Not used</dd></div>
        <div><dt>Advertising</dt><dd>Not used</dd></div>
      </dl>
    ),
  },
  {
    title: 'What cookies are',
    body: <p>Cookies are small files that a website can save in your browser, for example to keep you signed in or remember a choice.</p>,
  },
  {
    title: 'Cookies we use',
    body: <p>In English, our public pages do not set cookies. We do not use advertising, analytics or social media tracking cookies.</p>,
  },
  {
    title: 'What your browser remembers',
    body: (
      <>
        <p>Your browser saves the language you choose and your accessibility settings, such as text size, so that they stay the same on your next visit.</p>
        <p>We sometimes show a message about email updates. So that it does not keep coming back, your browser saves the date it may appear again, 30 days later, or your choice not to see it again.</p>
        <p>These are kept in your browser’s local storage. The date for the message goes in session storage if local storage is blocked. They are not cookies, do not identify you or your device, and are not sent to us. They stay until you clear this website’s data in your browser.</p>
      </>
    ),
  },
  {
    title: 'Security cookies',
    body: (
      <>
        <p>Our hosting provider, Vercel, may set a cookie if it needs to check that a visit comes from a real browser. This is not used for advertising.</p>
        <table>
          <thead>
            <tr><th scope="col">Type</th><th scope="col">What it does</th><th scope="col">Set by</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Security</th><td>Helps protect the website from attacks and automated abuse.</td><td>Vercel</td></tr>
          </tbody>
        </table>
      </>
    ),
  },
  {
    title: 'Translation cookies',
    body: <p>If you choose a language other than English, a cookie named googtrans tells Google Translate which language to use. Google may also set its own cookies. We delete the googtrans cookie when you go back to English.</p>,
  },
  {
    title: 'Map cookies',
    body: <p>If you choose to show a street map, OpenStreetMap may set its own cookies. Street maps do not load unless you ask for them.</p>,
  },
  {
    title: 'Managing cookies',
    body: <p>You can view, delete or block cookies in your browser’s settings. If you block them, a security check may not finish.</p>,
  },
  {
    title: 'Changes and questions',
    body: <p>If we add features that need cookies, such as accounts, we will update this page first. For questions, see the <Link to="/contact">Contact page</Link>. See also our <Link to="/legal/privacy">Privacy Policy</Link>.</p>,
  },
]

export default function Cookies() {
  return <LegalPage title="Cookie Policy" intro={`How ${site.name} uses cookies.`} updated="2026-12-28" sections={sections} />
}
