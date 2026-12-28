// Search, tabs, filters, sorting and pages for any list. Kept in the address, so Back returns to the same view.
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export function useDataList({ rows, columns, searchText, filters = [], tabs = [], defaultSort, pageSize = 10 }) {
  const [params, setParams] = useSearchParams()

  const set = (changes, keepPage) => setParams(current => {
    const next = new URLSearchParams(current)
    for (const [key, value] of Object.entries(changes)) value ? next.set(key, value) : next.delete(key)
    if (!keepPage) next.delete('page')
    return next
  }, { replace: true })

  // The address updates a moment after a key press. Until then the typed text wins, so fast typing loses nothing.
  const [typed, setTyped] = useState(null)
  const saved = params.get('q') || ''
  if (typed === saved) setTyped(null)
  const query = typed ?? saved
  const tab = params.get('tab') || tabs[0]?.key || ''
  const [sortKey, direction] = (params.get('sort') || defaultSort || '').split(':')
  const activeTab = tabs.find(item => item.key === tab) || tabs[0]

  let result = activeTab?.filter ? rows.filter(activeTab.filter) : rows
  if (query && searchText) result = result.filter(row => searchText(row).toLowerCase().includes(query.toLowerCase()))
  for (const filter of filters) {
    const value = params.get(filter.key)
    if (value) result = result.filter(row => filter.match(row, value))
  }

  const column = columns.find(item => item.key === sortKey && item.sort)
  if (column) {
    result = [...result].sort((a, b) => String(column.sort(a)).localeCompare(String(column.sort(b)), 'en', { numeric: true }))
    if (direction === 'desc') result.reverse()
  }

  const pages = Math.max(1, Math.ceil(result.length / pageSize))
  const page = Math.min(Number(params.get('page')) || 1, pages)
  const filtered = Boolean(query) || filters.some(filter => params.get(filter.key))

  return {
    visible: result.slice((page - 1) * pageSize, page * pageSize),
    total: result.length, first: result.length ? (page - 1) * pageSize + 1 : 0, last: Math.min(page * pageSize, result.length),
    page, pages, query, tab, sortKey, direction, filtered,
    values: Object.fromEntries(filters.map(filter => [filter.key, params.get(filter.key) || ''])),
    tabs: tabs.map(item => ({ key: item.key, label: item.label, count: item.filter ? rows.filter(item.filter).length : rows.length })),
    setQuery: value => { setTyped(value); set({ q: value }) },
    setTab: value => set({ tab: value === tabs[0].key ? '' : value }),
    setFilter: (key, value) => set({ [key]: value }),
    setPage: value => set({ page: value > 1 ? String(value) : '' }, true),
    sortBy: key => set({ sort: `${key}:${sortKey === key && direction !== 'desc' ? 'desc' : 'asc'}` }),
    clear: () => { setTyped(null); set(Object.fromEntries(['q', ...filters.map(filter => filter.key)].map(key => [key, '']))) },
  }
}
