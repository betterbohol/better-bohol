// Figures for the About page and the town pages, from the Philippine Statistics Authority unless noted,
// as listed at https://www.philatlas.com/visayas/r07/bohol.html
export const totals = { population: 1412726, area: 4772.52, barangays: 1109 } // population: 2024 census

// 2024: https://boholislandnews.com/2025/08/01/bohols-population-rises-to-1-41-million-psa-reports/
export const census = [
  [1903, 269223], [1918, 358387], [1939, 491608], [1948, 553407], [1960, 592194], [1970, 683297],
  [1975, 759370], [1980, 806013], [1990, 948403], [1995, 994440], [2000, 1139130], [2007, 1230110],
  [2010, 1255128], [2015, 1313560], [2020, 1394329], [2024, 1412726],
]

// 2015 census
export const ages = [
  { name: '14 and below', people: 421514 },
  { name: '15 to 64', people: 793325 },
  { name: '65 and over', people: 98721 },
]

// The provincial government's regular income in pesos, from the Bureau of Local Government Finance.
export const income = [
  [2009, 978497102], [2010, 1057047535], [2011, 1167076296], [2012, 1139304462],
  [2013, 1234282082], [2014, 1408515272], [2015, 1616114122], [2016, 1752864884],
]

// Population in the 2020 and 2015 censuses, land area in square kilometers, barangays, and the ZIP code
// from the Philippine Postal Corporation. Barangays and older censuses are in townProfiles.json.
export const towns = [
  { name: 'Alburquerque', people: 11246, before: 10540, area: 26.98, barangays: 11, zip: 6302 },
  { name: 'Alicia', people: 24374, before: 23517, area: 114.5, barangays: 15, zip: 6314 },
  { name: 'Anda', people: 17778, before: 16462, area: 61.89, barangays: 16, zip: 6311 },
  { name: 'Antequera', people: 14990, before: 14425, area: 118.6, barangays: 21, zip: 6335 },
  { name: 'Baclayon', people: 22461, before: 20591, area: 34.43, barangays: 17, zip: 6301 },
  { name: 'Balilihan', people: 18694, before: 17903, area: 127.27, barangays: 31, zip: 6342 },
  { name: 'Batuan', people: 13845, before: 12767, area: 48.79, barangays: 15, zip: 6318 },
  { name: 'Bien Unido', people: 26666, before: 27115, area: 27.39, barangays: 15, zip: 6326 },
  { name: 'Bilar', people: 18512, before: 17590, area: 129.71, barangays: 19, zip: 6317 },
  { name: 'Buenavista', people: 29711, before: 27261, area: 96, barangays: 35, zip: 6333 },
  { name: 'Calape', people: 33079, before: 30863, area: 75.36, barangays: 33, zip: 6328 },
  { name: 'Candijay', people: 30119, before: 29475, area: 103.26, barangays: 21, zip: 6312 },
  { name: 'Carmen', people: 49191, before: 46306, area: 239.45, barangays: 29, zip: 6319 },
  { name: 'Catigbian', people: 23805, before: 22675, area: 113.33, barangays: 22, zip: 6343 },
  { name: 'Clarin', people: 21158, before: 20301, area: 52.12, barangays: 24, zip: 6330 },
  { name: 'Corella', people: 9479, before: 8479, area: 37.22, barangays: 8, zip: 6337 },
  { name: 'Cortes', people: 18344, before: 16954, area: 27.32, barangays: 14, zip: 6341 },
  { name: 'Dagohoy', people: 19874, before: 19158, area: 77.59, barangays: 15, zip: 6322 },
  { name: 'Danao', people: 20245, before: 17890, area: 162.76, barangays: 17, zip: 6344 },
  { name: 'Dauis', people: 52492, before: 45663, area: 43.33, barangays: 12, zip: 6339 },
  { name: 'Dimiao', people: 14889, before: 14364, area: 135.75, barangays: 35, zip: 6305 },
  { name: 'Duero', people: 18861, before: 17876, area: 97.3, barangays: 21, zip: 6309 },
  { name: 'Garcia Hernandez', people: 24430, before: 24194, area: 84.62, barangays: 30, zip: 6307 },
  { name: 'Getafe', people: 33422, before: 30955, area: 179.17, barangays: 24, zip: 6334 },
  { name: 'Guindulman', people: 34104, before: 32408, area: 125.63, barangays: 19, zip: 6310 },
  { name: 'Inabanga', people: 48534, before: 45880, area: 168.49, barangays: 50, zip: 6332 },
  { name: 'Jagna', people: 35832, before: 33892, area: 120.5, barangays: 33, zip: 6308 },
  { name: 'Lila', people: 12240, before: 12257, area: 40.5, barangays: 18, zip: 6304 },
  { name: 'Loay', people: 17855, before: 16691, area: 48.24, barangays: 24, zip: 6303 },
  { name: 'Loboc', people: 17418, before: 15993, area: 57.65, barangays: 28, zip: 6316 },
  { name: 'Loon', people: 44224, before: 43034, area: 113.36, barangays: 67, zip: 6327 },
  { name: 'Mabini', people: 28701, before: 27171, area: 104.57, barangays: 22, zip: 6313 },
  { name: 'Maribojoc', people: 22178, before: 20688, area: 49.35, barangays: 22, zip: 6336 },
  { name: 'Panglao', people: 39839, before: 33553, area: 47.79, barangays: 10, zip: 6340 },
  { name: 'Pilar', people: 28693, before: 27256, area: 120.39, barangays: 21, zip: 6321 },
  { name: 'President Carlos P. Garcia', people: 23625, before: 23356, area: 54.82, barangays: 23, zip: 6346 },
  { name: 'Sagbayan', people: 24335, before: 22339, area: 69.61, barangays: 24, zip: 6331 },
  { name: 'San Isidro', people: 9909, before: 8744, area: 60.04, barangays: 12, zip: 6345 },
  { name: 'San Miguel', people: 25356, before: 24135, area: 123.29, barangays: 18, zip: 6323 },
  { name: 'Sevilla', people: 11376, before: 10661, area: 116.75, barangays: 13, zip: 6347 },
  { name: 'Sierra Bullones', people: 26095, before: 24745, area: 198.87, barangays: 22, zip: 6320 },
  { name: 'Sikatuna', people: 6906, before: 6726, area: 38.22, barangays: 10, zip: 6338 },
  { name: 'Tagbilaran City', people: 104976, before: 105051, area: 36.5, barangays: 15, zip: 6300 },
  { name: 'Talibon', people: 71272, before: 66969, area: 140.46, barangays: 25, zip: 6325 },
  { name: 'Trinidad', people: 35119, before: 31956, area: 195.3, barangays: 20, zip: 6324 },
  { name: 'Tubigon', people: 47886, before: 45893, area: 81.87, barangays: 34, zip: 6329 },
  { name: 'Ubay', people: 81799, before: 73712, area: 335.06, barangays: 44, zip: 6315 },
  { name: 'Valencia', people: 28392, before: 27126, area: 111.12, barangays: 35, zip: 6306 },
]
