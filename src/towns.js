import { districts } from './data/bohol.js'
import { towns } from './data/province.js'

const slug = name => name.toLowerCase().replaceAll('.', '').replaceAll(' ', '-')

// Every city and town with its district and the address of its own page.
export const allTowns = towns.map(town => {
  const district = districts.findIndex(({ places }) => places.includes(town.name))
  return {
    ...town,
    slug: slug(town.name),
    to: `/bohol/municipalities/${slug(town.name)}`,
    district: district + 1,
    districtName: districts[district].name,
    type: town.name.endsWith(' City') ? 'City' : 'Municipality',
  }
})
