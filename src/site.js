import { Cookie, FileSearch, FileText, House, Info, Landmark, Mail, Network, Newspaper, Plane, ShieldCheck } from 'lucide-react'
import { boholGroups, districts } from './data/bohol.js'
import { serviceGroups } from './data/services.js'
import { transparencyGroups } from './data/transparency.js'
import { travelGroups } from './data/travel.js'
import { allTowns } from './towns.js'

// The site's name, text and menu live here so they are changed in one place.
export const site = {
  name: 'Better Bohol',
  tagline: 'News, services and information for Bohol.',
  about: 'An independent civic technology project that makes public information and services in Bohol easier to find. This is not an official government website.',
  place: 'Bohol, Philippines',
  email: 'info@betterbohol.org', // shown in the footer
  phone: '', // shown in the footer once filled in
  weatherPlace: 'Tagbilaran, Bohol', // only the name: the location is set in the backend
}

// Shown on the Contact page. The legal pages use privacy and legal. SECURITY.md repeats security.
export const emails = {
  info: { label: 'General questions', address: site.email },
  support: { label: 'Help with the website or your account', address: 'support@betterbohol.org' },
  feedback: { label: 'Feedback and suggestions', address: 'feedback@betterbohol.org' },
  privacy: { label: 'Privacy and your personal information', address: 'privacy@betterbohol.org' },
  legal: { label: 'Terms of Use and legal questions', address: 'legal@betterbohol.org' },
  security: { label: 'Security problems', address: 'security@betterbohol.org' },
  partnerships: { label: 'Government offices and partners', address: 'partnerships@betterbohol.org' },
  developers: { label: 'Developers and contributors', address: 'developers@betterbohol.org' },
}

// Links each topic to its own page, or to its place on the page at "path".
const linkTopics = (path, groups) => groups.map(group => ({
  title: group.title,
  items: group.items.map(item => ({ ...item, to: item.to ?? `${path}#${item.id}` })),
}))

// An item with groups opens a dropdown with one column for each group.
export const menu = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'Bohol', groups: boholGroups },
  { to: '/services', label: 'Services', viewAll: 'View all services', groups: linkTopics('/services', serviceGroups) },
  { to: '/travel', label: 'Travel', viewAll: 'View all travel information', groups: linkTopics('/travel', travelGroups) },
  { to: '/transparency', label: 'Transparency', viewAll: 'View all transparency links', groups: linkTopics('/transparency', transparencyGroups) },
  { to: '/news', label: 'News' },
]

export const loginPath = '/auth/v1/login'

// Small links under the menu on phones and tablets.
export const menuLinks = [
  { to: '/bohol/hotlines', label: 'Hotlines' },
  { to: '/contact', label: 'Contact' },
  { to: '/about#better-bohol', label: 'About us' },
]

export const headerButton = { to: loginPath, label: 'Login' }

export const repository = 'https://github.com/betterbohol/better-bohol'
export const reportProblem = `${repository}/issues/new/choose`

// Use "to" for pages on this site and "url" for other websites.
export const footerLinks = [
  {
    title: 'Explore Bohol',
    links: [
      ...menu.map(({ to, label }) => ({ to, label })),
      { to: '/about#better-bohol', label: 'About us' },
      { to: '/contact', label: 'Contact' },
      { to: '/sitemap', label: 'Sitemap' },
      { url: repository, label: 'Source code' },
      { url: `${repository}#contributing`, label: 'Contribute' },
      { url: reportProblem, label: 'Report a problem' },
      { url: 'https://github.com/sponsors/renjiexpongcol', label: 'Support the project' },
    ],
  },
  {
    title: 'Government links',
    links: [
      { url: 'https://bohol.gov.ph', label: 'Province of Bohol' },
      { url: 'https://www.gov.ph', label: 'GOV.PH' },
      { url: 'https://data.gov.ph', label: 'Open Data Philippines' },
      { url: 'https://www.officialgazette.gov.ph', label: 'Official Gazette' },
      { url: 'https://op-proper.gov.ph', label: 'Office of the President' },
      { url: 'https://www.ovp.gov.ph', label: 'Office of the Vice President' },
      { url: 'https://senate.gov.ph', label: 'Senate of the Philippines' },
      { url: 'https://www.congress.gov.ph', label: 'House of Representatives' },
    ],
  },
  {
    title: 'Judiciary',
    links: [
      { url: 'https://sc.judiciary.gov.ph', label: 'Supreme Court' },
      { url: 'https://ca.judiciary.gov.ph', label: 'Court of Appeals' },
      { url: 'https://sb.judiciary.gov.ph', label: 'Sandiganbayan' },
    ],
  },
]

// Shown at the bottom of the footer, with the short name, and of each legal page.
export const legalLinks = [
  { to: '/legal/privacy', label: 'Privacy Policy', short: 'Privacy', icon: ShieldCheck, text: 'What information we handle, and why.' },
  { to: '/legal/terms', label: 'Terms of Use', short: 'Terms', icon: FileText, text: 'The rules for using this website.' },
  { to: '/legal/cookies', label: 'Cookie Policy', short: 'Cookies', icon: Cookie, text: 'What your browser saves for this website.' },
]

// Topics with a page of their own are already listed under that page.
const ownTopics = (path, groups) => linkTopics(path, groups)
  .map(({ title, items }) => ({ title, links: items.filter(item => item.to.startsWith(`${path}#`)) }))
  .filter(({ links }) => links.length > 0)

// The sections of the Sitemap page. The search page looks through the same links.
// Leave out login, admin and other account pages.
export const sitemap = [
  {
    id: 'main-pages',
    title: 'Main pages',
    groups: [{
      links: [
        { to: '/', icon: House, label: 'Home', text: 'Search, services and the latest news.' },
        { to: '/services', icon: Landmark, label: 'Services', text: 'Where to go for public services.' },
        { to: '/travel', icon: Plane, label: 'Travel', text: 'Places to see and how to get here.' },
        { to: '/transparency', icon: FileSearch, label: 'Transparency', text: 'Budgets, audits, contracts and laws.' },
        { to: '/news', icon: Newspaper, label: 'News', text: 'Updates from around Bohol.' },
        { to: '/about#better-bohol', icon: Info, label: 'About us', text: `What ${site.name} is and how to help.` },
        { to: '/contact', icon: Mail, label: 'Contact', text: 'Send a question or feedback.' },
        { to: '/sitemap', icon: Network, label: 'Sitemap', text: 'Every page on this website.' },
      ],
    }],
  },
  { id: 'bohol', title: 'Bohol', groups: boholGroups.map(({ title, items }) => ({ title, links: items })) },
  {
    id: 'towns',
    title: 'Cities and towns',
    compact: true, // Names only, because the list is long.
    groups: districts.map(({ name }) => ({
      title: name,
      links: allTowns.filter(town => town.districtName === name).map(town => ({ to: town.to, label: town.name, text: `${name}, ZIP ${town.zip}` })),
    })),
  },
  { id: 'services', title: 'Services', groups: ownTopics('/services', serviceGroups) },
  { id: 'travel', title: 'Travel', groups: ownTopics('/travel', travelGroups) },
  { id: 'transparency', title: 'Transparency', groups: ownTopics('/transparency', transparencyGroups) },
  { id: 'legal', title: 'Legal', groups: [{ links: legalLinks }] },
]

// An icon appears in the footer once its url is filled in.
export const socialLinks = [
  { icon: 'facebook', label: 'Facebook', url: '' },
  { icon: 'instagram', label: 'Instagram', url: '' },
  { icon: 'youtube', label: 'YouTube', url: '' },
  { icon: 'x', label: 'X', url: '' },
  { icon: 'github', label: 'GitHub', url: repository },
]
