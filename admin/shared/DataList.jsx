// The table used by every list: a table on computers, stacked rows with labels on phones.
import { ArrowDown, ArrowUp, Search } from 'lucide-react'
import { Empty, Tabs } from './ui.jsx'
import { useDataList } from './useDataList.js'

export default function DataList({ label, rows, columns, searchText, filters, tabs, defaultSort, pageSize, empty, rowKey = row => row.id }) {
  const list = useDataList({ rows, columns, searchText, filters, tabs, defaultSort, pageSize })

  return (
    <div className="data-list">
      {list.tabs.length > 0 && <Tabs label={`${label} views`} tabs={list.tabs} value={list.tab} onChange={list.setTab} />}
      <div className="toolbar">
        {searchText && (
          <label className="search">
            <Search size={18} aria-hidden="true" />
            <span className="visually-hidden">Search {label}</span>
            <input type="search" value={list.query} placeholder={`Search ${label.toLowerCase()}`} onChange={event => list.setQuery(event.target.value)} />
          </label>
        )}
        {(filters || []).map(filter => (
          <select key={filter.key} aria-label={filter.label} value={list.values[filter.key]} onChange={event => list.setFilter(filter.key, event.target.value)}>
            <option value="">{filter.label}: all</option>
            {filter.options.map(item => (typeof item === 'string' ? <option key={item}>{item}</option> : <option key={item.value} value={item.value}>{item.label}</option>))}
          </select>
        ))}
        {list.filtered && <button type="button" className="btn" onClick={list.clear}>Clear</button>}
      </div>

      {!list.total
        ? (list.filtered
          ? <Empty title="No matches" text="Try other words, or clear the filters."><button type="button" className="btn" onClick={list.clear}>Clear search and filters</button></Empty>
          : <Empty {...empty} />)
        : (
          <div className="card table-card">
            <table>
              <caption className="visually-hidden">{label}</caption>
              <thead>
                <tr>
                  {columns.map(column => (
                    <th key={column.key} scope="col" aria-sort={list.sortKey === column.key ? (list.direction === 'desc' ? 'descending' : 'ascending') : undefined}>
                      {column.sort
                        ? (
                          <button type="button" className="sort" onClick={() => list.sortBy(column.key)}>
                            {column.label}
                            {list.sortKey === column.key && (list.direction === 'desc' ? <ArrowDown size={14} aria-hidden="true" /> : <ArrowUp size={14} aria-hidden="true" />)}
                          </button>
                        )
                        : column.label || <span className="visually-hidden">Actions</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.visible.map(row => (
                  <tr key={rowKey(row)}>
                    {columns.map(column => <td key={column.key} data-label={column.label} className={column.className}>{column.render(row)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      {list.total > 0 && (
        <nav className="pager" aria-label={`${label} pages`}>
          <span>Showing {list.first} to {list.last} of {list.total}</span>
          {list.pages > 1 && (
            <span className="actions">
              <button type="button" className="btn" disabled={list.page === 1} onClick={() => list.setPage(list.page - 1)}>Previous</button>
              <button type="button" className="btn" disabled={list.page === list.pages} onClick={() => list.setPage(list.page + 1)}>Next</button>
            </span>
          )}
        </nav>
      )}
    </div>
  )
}
