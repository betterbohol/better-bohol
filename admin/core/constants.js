// Lists the whole admin shares. The backend will later send these.
export const ROLES = { viewer: 'Viewer', author: 'Author', reviewer: 'Reviewer', editor: 'Editor', admin: 'Administrator', superadmin: 'Super Admin' }

export const DUTIES = { caseworker: 'Case worker', datamanager: 'Data manager', portalmanager: 'Portal manager' }

// What each role and duty is for, in the words of the site map.
export const ABOUT = {
  viewer: 'reads drafts', author: 'writes own content', reviewer: 'approves others’ work', editor: 'edits and publishes', admin: 'users and settings', superadmin: 'everything',
  caseworker: 'answers reports', datamanager: 'checks outside data', portalmanager: 'runs town portals',
}

export const OFFICES = [
  'Provincial information', 'Education', 'Engineering', 'Health', 'Agriculture',
  'Tourism', 'Disaster office', 'Treasury', 'Civil registry',
]

export const TOWNS = [
  'Alburquerque', 'Alicia', 'Anda', 'Antequera', 'Baclayon', 'Balilihan', 'Batuan', 'Bien Unido', 'Bilar', 'Buenavista',
  'Calape', 'Candijay', 'Carmen', 'Catigbian', 'Clarin', 'Corella', 'Cortes', 'Dagohoy', 'Danao', 'Dauis', 'Dimiao', 'Duero',
  'Garcia Hernandez', 'Getafe', 'Guindulman', 'Inabanga', 'Jagna', 'Lila', 'Loay', 'Loboc', 'Loon', 'Mabini', 'Maribojoc',
  'Panglao', 'Pilar', 'President Carlos P. Garcia', 'Sagbayan', 'San Isidro', 'San Miguel', 'Sevilla', 'Sierra Bullones',
  'Sikatuna', 'Tagbilaran City', 'Talibon', 'Trinidad', 'Tubigon', 'Ubay', 'Valencia',
]

export const ARCHIVE_REASONS = { finished: 'Finished', replaced: 'Replaced', ended: 'Ended', wrong: 'Wrong information' }

export const LANGUAGES = { en: 'English', fil: 'Filipino', ceb: 'Cebuano' }
