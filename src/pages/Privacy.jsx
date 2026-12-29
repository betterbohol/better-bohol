import { Link } from 'react-router-dom'
import LegalPage from '../components/LegalPage.jsx'
import { repository, site } from '../site.js'

// Update this page before adding email updates, forms or analytics, or changing how accounts work.
const sections = [
  {
    title: 'In short',
    body: <p>You can read this website without an account and without giving us your name, email address or any other personal details. If you create an account, we ask only for your email address. We do not use advertising or analytics, and we do not sell personal information.</p>,
  },
  {
    title: 'Information processed when you visit',
    body: <p>Our hosting provider, <a href="https://vercel.com/legal/privacy-policy">Vercel</a>, processes technical information to deliver the website and keep it secure. This can include your IP address, browser type, the page requested, and the date and time. Vercel may process it outside the Philippines.</p>,
  },
  {
    title: 'Weather',
    body: <p>The weather shown is always for {site.weatherPlace}. Our server requests it from Open-Meteo. We do not ask for your location or send your details to Open-Meteo.</p>,
  },
  {
    title: 'Translation',
    body: <p>Pages are translated by Google Translate, and only if you choose a language other than English. Google then receives the text of the page, your IP address and browser details, and handles them under its <a href="https://policies.google.com/privacy">own privacy policy</a>. What you type in the search box is not sent for translation.</p>,
  },
  {
    title: 'Map',
    body: <p>Street maps come from OpenStreetMap and load only when you choose to show them. The town borders on our maps come from this website. OpenStreetMap then receives your IP address and browser details, and handles them under its <a href="https://osmfoundation.org/wiki/Privacy_Policy">own privacy policy</a>.</p>,
  },
  {
    title: 'Accounts',
    body: (
      <>
        <p>An account is optional. Sign-in is run by <a href="https://clerk.com/legal/privacy">Clerk</a>. If you sign up or sign in, Clerk receives your email address, your password and your name if you give them, sends you a code, and keeps your account and a record of your sign-ins. While you are signed in, your browser also sends our own server a token that shows who you are. The first time, our server saves your email address and your name, if you gave one, with your account number from Clerk.</p>
        <p>Clerk’s sign-in software loads on every page, even if you have no account, so Clerk receives your IP address and browser details when you visit. Clerk may process information outside the Philippines, under its own privacy policy.</p>
      </>
    ),
  },
  {
    title: 'Email updates',
    body: <p>Email updates are not open yet, so the website does not collect information for them. We will update this policy before they open. We do not use device fingerprinting.</p>,
  },
  {
    title: 'Other websites',
    body: <p>Links can take you to websites with their own privacy policies. For example, anything you post in our <a href={repository}>GitHub repository</a> is public and handled by GitHub.</p>,
  },
  {
    title: 'Your rights',
    body: <p>The Data Privacy Act of 2012 (Republic Act No. 10173) gives you rights over your personal information, including the rights to be informed, to access and correct it, to object to its use, and to have it erased or blocked in certain cases. You can also file a complaint with the <a href="https://privacy.gov.ph">National Privacy Commission</a>.</p>,
  },
  {
    title: 'Changes and questions',
    body: <p>We may update this policy and will change the date above when we do. For questions, see the <Link to="/contact">Contact page</Link>. Our <Link to="/legal/cookies">Cookie Policy</Link> explains cookies.</p>,
  },
]

export default function Privacy() {
  return <LegalPage title="Privacy Policy" intro={`What happens to your information when you visit ${site.name}.`} updated="2026-12-29" sections={sections} />
}
