// The public site as a visitor would see it, built only from published sample content.
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import logo from '../../../src/assets/logo.webp'
import { TYPES } from '../../core/contentTypes.js'
import { getDb } from '../../core/db.js'
import { publicView } from '../../core/workflow.js'
import { useDb } from '../../shared/hooks.js'
import Preview, { AlertBanner } from '../../shared/Preview.jsx'
import { Card, date, PageHeader, Tabs } from '../../shared/ui.jsx'

const sections = ['news', 'services', 'offices', 'events', 'documents']

export default function SitePreview() {
  useDb()
  const db = getDb()
  const [params, setParams] = useSearchParams()
  const [width, setWidth] = useState('wide')
  const page = params.get('page') || 'home'
  const go = next => setParams(next === 'home' ? {} : { page: next })

  const on = sections.filter(type => db.settings.modules[type])
  const published = db.records.filter(record => db.settings.modules[record.type]).map(record => ({ record, view: publicView(record) })).filter(item => item.view)
  const listed = type => published
    .filter(item => item.record.type === type && item.view.listed)
    .sort((a, b) => b.record.liveAt.localeCompare(a.record.liveAt))
  const item = published.find(entry => entry.record.id === params.get('item'))
  const alerts = listed('alerts')

  const cards = list => (list.length
    ? (
      <ul className="cards">
        {list.map(({ record, view }) => (
          <li key={record.id}>
            <time dateTime={record.liveAt}>{date(record.liveAt)}</time>
            <h3><Link to={`?page=${record.type}&item=${record.id}`}>{view.data.title}</Link></h3>
            <p>{view.data.summary}</p>
          </li>
        ))}
      </ul>
    )
    : <p className="notice">Nothing has been published yet.</p>)

  const featured = db.settings.homepage.featured.map(id => published.find(entry => entry.record.id === id && entry.view.listed)).filter(Boolean)

  return (
    <>
      <PageHeader title="Public site preview" text="Only published content appears here" />
      <Tabs label="Width" tabs={[{ key: 'wide', label: 'Computer' }, { key: 'phone', label: 'Phone' }]} value={width} onChange={setWidth} />
      <Card className={width === 'phone' ? 'phone-frame' : ''}>
        <p className="banner waiting">Sample data. Nothing here is an official announcement.</p>
        <p><img src={logo} alt="Better Bohol" width="180" /></p>
        <Tabs label="Public pages" tabs={[{ key: 'home', label: 'Home' }, ...on.map(type => ({ key: type, label: TYPES[type].label }))]} value={page} onChange={go} />
        {alerts.map(({ record, view }) => <AlertBanner key={record.id} data={view.data} />)}

        {item ? (
          <>
            {item.view.note && <p className="banner waiting">{item.view.note}</p>}
            {item.view.redirect
              ? <p>This page was replaced. Visitors are sent to {item.view.redirect}.</p>
              : <Preview type={item.record.type} data={item.view.data} media={db.media} at={item.record.liveAt} />}
          </>
        ) : params.get('item') ? (
          <p className="notice">Page not found. This item is not public.</p>
        ) : page === 'home' ? (
          <>
            <p className="intro">{db.settings.homepage.overview}</p>
            {featured.length > 0 && <><h2>Featured</h2>{cards(featured)}</>}
            {on.includes('news') && <><h2>Latest news</h2>{cards(listed('news').slice(0, 3))}</>}
            {on.includes('services') && <><h2>Services</h2>{cards(listed('services').slice(0, 6))}</>}
            <h2>Important links</h2>
            <ul>
              {db.settings.homepage.links.map(line => {
                const [name, url] = line.split('|').map(part => part.trim())
                return <li key={line}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>
              })}
            </ul>
          </>
        ) : on.includes(page) ? (
          <><h2>{TYPES[page].label}</h2>{cards(listed(page))}</>
        ) : <p className="notice">This module is switched off.</p>}
      </Card>
    </>
  )
}
