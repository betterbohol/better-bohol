import { Anchor, Bus, CalendarDays, Church, CloudSun, Fish, Handshake, Map, Mountain, PawPrint, Plane, Ship, Siren, TreePalm, Trees, Waves } from 'lucide-react'

// Shown in the Travel menu and on the Travel page. See services.js for how an entry works.
// An entry also appears on the pages of the towns listed in "towns".
export const travelGroups = [
  {
    title: 'Places to see',
    items: [
      { id: 'chocolate-hills', towns: ['Batuan', 'Carmen', 'Sagbayan'], icon: Mountain, label: 'Chocolate Hills', text: 'More than 1,200 grass-covered hills.', more: 'The limestone hills turn brown in the dry season, which gives them their name.' },
      { id: 'panglao', towns: ['Panglao'], icon: TreePalm, label: 'Panglao beaches', text: 'White sand near the airport.', more: 'Panglao Island is the main beach area of the province.' },
      { id: 'loboc-river', towns: ['Loboc'], icon: Waves, label: 'Loboc River', text: 'Lunch cruises on a winding river.', more: 'Loboc is about 28 kilometers east of Tagbilaran.' },
      { id: 'hinagdanan-cave', towns: ['Dauis'], icon: Anchor, label: 'Hinagdanan Cave', text: 'A sunlit cave with a lagoon in Dauis.', more: 'Light enters through holes in the ceiling. The steps and floor can be slippery.' },
    ],
  },
  {
    title: 'Nature & heritage',
    items: [
      { id: 'tarsiers', towns: ['Corella', 'Loboc'], icon: PawPrint, label: 'Tarsiers', text: 'See them in Corella and Loboc.', more: 'Tarsiers are small, shy and active at night. Keep quiet, do not touch them and do not use flash.' },
      { id: 'bilar-forest', towns: ['Bilar', 'Loboc'], icon: Trees, label: 'Bilar man-made forest', text: 'Two kilometers of mahogany trees.', more: 'The planted forest lines the road between Loboc and Bilar.' },
      { id: 'baclayon-church', towns: ['Baclayon'], icon: Church, label: 'Baclayon Church', text: 'In Bohol’s oldest Christian settlement.', more: 'Jesuit priests founded the settlement in 1596.' },
      { id: 'danajon-bank', towns: ['Bien Unido', 'Getafe', 'President Carlos P. Garcia', 'Talibon'], icon: Fish, label: 'Danajon Bank', text: 'A rare double barrier reef.', more: 'The reef lies between Bohol, Cebu and Leyte.' },
    ],
  },
  {
    title: 'Getting here',
    items: [
      { id: 'by-air', towns: ['Panglao'], icon: Plane, label: 'By air', text: 'Bohol–Panglao International Airport.', more: 'The airport is on Panglao Island, which is joined to the mainland by road. Its code is TAG.' },
      { id: 'by-sea', towns: ['Tagbilaran City', 'Tubigon'], icon: Ship, label: 'By sea', text: 'Ferries from Cebu to two main ports.', more: 'Ferries from Cebu take about two hours to Tagbilaran, or one to one and a half hours to Tubigon. Check times with the ferry company.' },
      { id: 'from-tubigon', towns: ['Tubigon'], icon: Bus, label: 'From Tubigon', text: 'By road to Tagbilaran.', more: 'The trip to Tagbilaran takes about one to one and a half hours by land.' },
      { id: 'geopark', icon: Handshake, label: 'Bohol Island Geopark', text: 'The first UNESCO geopark in the country.', more: 'Read about the sites and how to visit them with care.', url: 'https://geopark.bohol.gov.ph', source: 'Bohol Island UNESCO Global Geopark' },
    ],
  },
  {
    title: 'Plan your trip',
    items: [
      { id: 'map', icon: Map, label: 'Map', text: 'Find your way around the province.', to: '/bohol/map' },
      { id: 'weather', icon: CloudSun, label: 'Weather', text: 'Current conditions in Tagbilaran.', to: '/bohol/weather' },
      { id: 'holidays', icon: CalendarDays, label: 'Holidays', text: 'Days when offices are closed.', to: '/bohol/holidays' },
      { id: 'hotlines', icon: Siren, label: 'Hotlines', text: 'Emergency numbers to keep close.', to: '/bohol/hotlines' },
    ],
  },
]
