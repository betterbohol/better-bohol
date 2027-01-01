import { Link } from 'react-router-dom'
import { DRAFT_DAYS } from '../../admin/core/drafts.js'
import EmailLink from '../components/EmailLink.jsx'
import LegalPage from '../components/LegalPage.jsx'
import { emails, site } from '../site.js'

// Update this page before adding anything that stores data in the visitor's browser.
const sections = [
  {
    title: 'At a glance',
    body: (
      <dl className="legal-list">
        <div><dt>Sign-in</dt><dd>Set by Clerk, our sign-in service</dd></div>
        <div><dt>Security checks</dt><dd>Only when needed</dd></div>
        <div><dt>Translation</dt><dd>Only if you choose another language</dd></div>
        <div><dt>Language and accessibility</dt><dd>Remembered in your browser</dd></div>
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
    body: <p>Our sign-in service can set cookies on any page. The other cookies below are set only when they are needed or when you choose a feature that uses them. We do not use advertising, analytics or social media tracking cookies.</p>,
  },
  {
    title: 'What your browser remembers',
    body: (
      <>
        <p>Your browser saves the language you choose and your accessibility settings, such as text size, so that they stay the same on your next visit.</p>
        <p>These are kept in your browser’s local storage. They are not cookies, do not identify you or your device, and are not sent to us. They stay until you clear this website’s data in your browser.</p>
        <p>If you sign in and open the dashboard, your browser also saves your name, your email address, how you arranged the dashboard and what you write there. This is not sent to us yet. You can delete what you wrote in the dashboard under “Settings”, or everything by clearing this website’s data.</p>
        <p>Text you typed in the dashboard but did not save is kept too, so that closing the page does not lose it. When you sign out, we ask whether to keep or remove it. Kept text is removed when this website is opened after {DRAFT_DAYS} days.</p>
      </>
    ),
  },
  {
    title: 'Sign-in cookies',
    body: <p>Accounts are run by <a href="https://clerk.com/legal/privacy">Clerk</a>. Its software loads on every page to check whether you are signed in, and it can set cookies and save data in your browser even if you have no account. If you sign in, its cookies keep you signed in. They are not used for advertising.</p>,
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
    body: <p>You can view, delete or block cookies in your browser’s settings. If you block them, you may not be able to sign in, and a security check may not finish.</p>,
  },
  {
    title: 'Changes and questions',
    body: <p>If we add other features that need cookies, we will update this page first. For questions, email <EmailLink>{emails.privacy.address}</EmailLink>. See also our <Link to="/legal/privacy">Privacy Policy</Link>.</p>,
  },
]

export default function Cookies() {
  return <LegalPage title="Cookie Policy" intro={`How ${site.name} uses cookies.`} updated="2026-12-29" sections={sections} />
}
