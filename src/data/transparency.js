import { ChartColumn, ClipboardCheck, Database, FileSearch, Gavel, HardHat, Landmark, Megaphone, MessageSquare, Scale, ScrollText, Wallet } from 'lucide-react'

// Shown in the Transparency menu and on the Transparency page. See services.js for how an entry works.
export const transparencyGroups = [
  {
    title: 'Budget & spending',
    items: [
      { id: 'national-budget', icon: Wallet, label: 'National budget', text: 'How public money is planned.', more: 'The Department of Budget and Management publishes the national budget.', url: 'https://www.dbm.gov.ph', source: 'DBM' },
      { id: 'audit', icon: ClipboardCheck, label: 'Audit reports', text: 'How public money was spent.', more: 'The Commission on Audit checks national offices, provinces, cities and towns.', url: 'https://www.coa.gov.ph', source: 'Commission on Audit' },
      { id: 'procurement', icon: Gavel, label: 'Bids & contracts', text: 'What the government is buying.', more: 'Government offices post bidding notices and awards on PhilGEPS.', url: 'https://philgeps.gov.ph', source: 'PhilGEPS' },
    ],
  },
  {
    title: 'Projects & plans',
    items: [
      { id: 'provincial-government', icon: Landmark, label: 'Provincial government', text: 'Official news and offices of the province.', more: 'The official website of the Provincial Government of Bohol.', url: 'https://bohol.gov.ph', source: 'Province of Bohol' },
      { id: 'planning', icon: ChartColumn, label: 'Provincial planning', text: 'Plans and figures about Bohol.', more: 'Published by the Provincial Planning and Development Office.', url: 'https://ppdo.bohol.gov.ph', source: 'PPDO Bohol' },
      { id: 'public-works', icon: HardHat, label: 'Public works', text: 'National roads, bridges and flood control.', more: 'The Department of Public Works and Highways builds and maintains national roads and bridges.', url: 'https://www.dpwh.gov.ph', source: 'DPWH' },
    ],
  },
  {
    title: 'Records & data',
    items: [
      { id: 'foi', icon: FileSearch, label: 'Freedom of information', text: 'Ask a national office for records.', more: 'Send a request to a national government office online.', url: 'https://www.foi.gov.ph', source: 'eFOI' },
      { id: 'open-data', icon: Database, label: 'Open data', text: 'Government data you can download.', more: 'Data sets shared by national government offices.', url: 'https://data.gov.ph', source: 'Open Data Philippines' },
      { id: 'laws', icon: ScrollText, label: 'Laws & proclamations', text: 'Official texts of national laws.', more: 'The Official Gazette publishes laws, executive orders and proclamations.', url: 'https://www.officialgazette.gov.ph', source: 'Official Gazette' },
    ],
  },
  {
    title: 'Report a concern',
    items: [
      { id: 'corruption', icon: Scale, label: 'Corruption', text: 'File a complaint about an official.', more: 'The Office of the Ombudsman investigates complaints against public officials and employees.', url: 'https://www.ombudsman.gov.ph', source: 'Ombudsman' },
      { id: 'red-tape', icon: Megaphone, label: 'Red tape', text: 'Report delays and extra requirements.', more: 'The Anti-Red Tape Authority acts on complaints about slow government transactions.', url: 'https://arta.gov.ph', source: 'ARTA' },
      { id: 'complaints', icon: MessageSquare, label: 'Citizens’ complaints', text: 'Call the 8888 hotline.', more: 'A national hotline for complaints about government service.', url: 'https://8888.gov.ph', source: '8888' },
    ],
  },
]
