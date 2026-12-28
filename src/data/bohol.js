import { Banknote, BookOpen, Building2, CalendarDays, CloudSun, Info, Map, Music, Siren } from 'lucide-react'

// The pages in the Bohol menu. The sitemap and search use this list too.
// Each one also needs a route in src/App.jsx and its address in vercel.json.
export const boholGroups = [
  {
    title: 'The province',
    items: [
      { to: '/bohol', icon: Info, label: 'About Bohol', text: 'The province at a glance.' },
      { to: '/bohol/history', icon: BookOpen, label: 'History', text: 'From the blood compact to the first geopark.' },
      { to: '/bohol/culture', icon: Music, label: 'Culture', text: 'Language, festivals, food, music and craft.' },
    ],
  },
  {
    title: 'Places & weather',
    items: [
      { to: '/bohol/municipalities', icon: Building2, label: 'Municipalities', text: '47 towns and one city in three districts.' },
      { to: '/bohol/map', icon: Map, label: 'Map', text: 'Interactive map of the province.' },
      { to: '/bohol/weather', icon: CloudSun, label: 'Weather', text: 'Current conditions in Tagbilaran.' },
    ],
  },
  {
    title: 'Everyday information',
    items: [
      { to: '/bohol/hotlines', icon: Siren, label: 'Hotlines', text: 'Emergency numbers to keep close.' },
      { to: '/bohol/holidays', icon: CalendarDays, label: 'Holidays', text: 'National holidays and Bohol’s own.' },
      { to: '/bohol/forex', icon: Banknote, label: 'Forex', text: 'Where to find official peso exchange rates.' },
    ],
  },
]
export const boholPages = boholGroups.flatMap(group => group.items)

// Places: Philippine Statistics Authority. Population: 2024 census.
export const facts = [
  { name: 'Capital', value: 'Tagbilaran City' },
  { name: 'Region', value: 'Central Visayas' },
  { name: 'Cities and towns', value: '1 city, 47 municipalities' },
  { name: 'Barangays', value: '1,109' },
  { name: 'Population', value: 'About 1.41 million (2024)' },
]

export const history = [
  { year: '1565', title: 'The blood compact', text: 'Datu Sikatuna and the Spanish explorer Miguel López de Legazpi seal a treaty of friendship, known as the Sandugo.' },
  { year: '1621', title: 'The Tamblot uprising', text: 'Tamblot, a babaylan or native priest, leads a revolt against Spanish rule and religion.' },
  { year: '1744–1829', title: 'The Dagohoy rebellion', text: 'Francisco Dagohoy starts a revolt that lasts about 85 years, the longest in Philippine history.' },
  { year: '1854', title: 'A province of its own', text: 'Bohol is separated from Cebu on July 22, a date still marked every year as Bohol Day.' },
  { year: '1957', title: 'A Boholano president', text: 'Carlos P. Garcia, born in Talibon, becomes the eighth President of the Philippines.' },
  { year: '2013', title: 'The great earthquake', text: 'A magnitude 7.2 earthquake on October 15 kills more than 200 people and damages homes and centuries-old churches.' },
  { year: '2021', title: 'Typhoon Odette', text: 'The typhoon crosses the province in December and leaves widespread damage.' },
  { year: '2023', title: 'The first geopark', text: 'Bohol Island becomes the first UNESCO Global Geopark in the Philippines.' },
]

export const culture = [
  { title: 'Language', text: 'Most people speak Boholano, also called Bol-anon, a variety of Cebuano with its own sounds and words.' },
  { title: 'Sandugo Festival', text: 'Held every July in Tagbilaran, with street dancing and a reenactment of the 1565 blood compact.' },
  { title: 'Music', text: 'Loboc is known for its musicians, including the Loboc Children’s Choir, which has performed abroad.' },
  { title: 'Food', text: 'Look for calamay from Jagna, ubi kinampay (a fragrant purple yam) and peanut kisses.' },
  { title: 'Craft', text: 'Antequera is known for its baskets, and Alburquerque for asin tibuok, sea salt made in clay pots.' },
  { title: 'Faith', text: 'Town fiestas honor patron saints, and old stone churches such as Baclayon’s remain at the center of community life.' },
]

// From the Provincial Planning and Development Office, https://ppdo.bohol.gov.ph
export const districts = [
  { name: 'First District', places: ['Tagbilaran City', 'Alburquerque', 'Antequera', 'Baclayon', 'Balilihan', 'Calape', 'Catigbian', 'Corella', 'Cortes', 'Dauis', 'Loon', 'Maribojoc', 'Panglao', 'Sikatuna', 'Tubigon'] },
  { name: 'Second District', places: ['Bien Unido', 'Buenavista', 'Clarin', 'Dagohoy', 'Danao', 'Getafe', 'Inabanga', 'President Carlos P. Garcia', 'Sagbayan', 'San Isidro', 'San Miguel', 'Talibon', 'Trinidad', 'Ubay'] },
  { name: 'Third District', places: ['Alicia', 'Anda', 'Batuan', 'Bilar', 'Candijay', 'Carmen', 'Dimiao', 'Duero', 'Garcia Hernandez', 'Guindulman', 'Jagna', 'Lila', 'Loay', 'Loboc', 'Mabini', 'Pilar', 'Sevilla', 'Sierra Bullones', 'Valencia'] },
]

// Add a number only after checking it with the office that answers it.
export const hotlines = [
  { name: 'National emergency hotline', number: '911', text: 'Police, fire, medical and rescue.' },
  { name: 'Philippine Red Cross', number: '143', text: 'Ambulance, blood and disaster help.' },
]

// Update every year. National: Proclamation No. 1427, s. 2026. Bohol: Republic Acts 7683 and 7448.
const regular = 'Regular holiday'
const special = 'Special non-working day'
const local = 'Bohol only, special non-working day'
export const holidayYear = 2027
export const holidays = [
  { date: '2027-01-01', name: 'New Year’s Day', type: regular },
  { date: '2027-02-06', name: 'Chinese New Year', type: special },
  { date: '2027-03-25', name: 'Maundy Thursday', type: regular },
  { date: '2027-03-26', name: 'Good Friday', type: regular },
  { date: '2027-03-27', name: 'Black Saturday', type: special },
  { date: '2027-04-09', name: 'Araw ng Kagitingan', type: regular },
  { date: '2027-05-01', name: 'Labor Day', type: regular },
  { date: '2027-06-12', name: 'Independence Day', type: regular },
  { date: '2027-07-22', name: 'Bohol Day', type: local },
  { date: '2027-08-21', name: 'Ninoy Aquino Day', type: special },
  { date: '2027-08-30', name: 'National Heroes Day', type: regular },
  { date: '2027-11-01', name: 'All Saints’ Day', type: special },
  { date: '2027-11-02', name: 'All Souls’ Day', type: special },
  { date: '2027-11-04', name: 'Carlos P. Garcia Day', type: local },
  { date: '2027-11-30', name: 'Bonifacio Day', type: regular },
  { date: '2027-12-08', name: 'Feast of the Immaculate Conception', type: special },
  { date: '2027-12-24', name: 'Christmas Eve', type: special },
  { date: '2027-12-25', name: 'Christmas Day', type: regular },
  { date: '2027-12-30', name: 'Rizal Day', type: regular },
  { date: '2027-12-31', name: 'Last day of the year', type: special },
]
