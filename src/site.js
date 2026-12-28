import { services } from './data/services.js'

// The site's name, text and menu live here so they are changed in one place.
export const site = {
  name: 'Better Bohol',
  tagline: 'News, services and information for Bohol.',
  about: 'An independent civic technology project that makes public information and services in Bohol easier to find. This is not an official government website.',
  place: 'Bohol, Philippines',
  email: '', // shown on the Contact page and in the footer once filled in
  phone: '', // shown in the footer once filled in
  weatherPlace: 'Tagbilaran, Bohol', // the location is set in the backend, in server/weatherRoutes.js
}

// An item with children opens a dropdown.
export const menu = [
  { to: '/', label: 'Home' },
  {
    to: '/services',
    label: 'Services',
    children: [
      { to: '/services', label: 'All services' },
      ...services.map(service => ({ to: `/services#${service.id}`, label: service.name })),
    ],
  },
  { to: '/news', label: 'News' },
]

export const headerButton = { to: '/login', label: 'Login' }

const repository = 'https://github.com/betterbohol/better-bohol'

// Use "to" for pages on this site and "url" for other websites.
export const footerLinks = [
  {
    title: 'Explore',
    links: [...menu.map(({ to, label }) => ({ to, label })), { to: '/contact', label: 'Contact' }],
  },
  {
    title: 'Get involved',
    links: [
      { url: repository, label: 'Source code' },
      { url: `${repository}#contributing`, label: 'Contribute' },
      { url: `${repository}/issues/new/choose`, label: 'Report a problem' },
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

// An icon appears in the footer once its url is filled in.
export const socialLinks = [
  { icon: 'facebook', label: 'Facebook', url: '' },
  { icon: 'instagram', label: 'Instagram', url: '' },
  { icon: 'youtube', label: 'YouTube', url: '' },
  { icon: 'x', label: 'X', url: '' },
  { icon: 'github', label: 'GitHub', url: repository },
]
