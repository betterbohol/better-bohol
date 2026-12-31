// Edit mode, for a person's own dashboard and for the default of a role. Nothing is saved until Save changes.
import { Plus, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useBlocker } from 'react-router-dom'
import { newItem, widgetOf, WIDTHS } from '../../core/dashboard.js'
import { useAction, useFeedback } from '../../shared/hooks.js'
import { useDrag } from './useDrag.js'
import Widget from './Widget.jsx'
import WidgetLibrary from './WidgetLibrary.jsx'

const nameOf = key => widgetOf(key).name
const choices = widget => widget.settings.filter(setting => setting.options.length > 1)

// saved: the layout as it is now. widgets: what may be added. save(layout) and reset() answer null when they fail.
// reset is { label, title, text, run, off }, where off means there is nothing to go back to. cancel leaves edit mode.
// onDirty hears whether there are unsaved changes.
export default function DashboardEditor({ saved, widgets, live, save, reset, cancel, onDirty }) {
  const { ask } = useFeedback()
  const action = useAction()
  const [layout, setLayout] = useState(saved)
  const [adding, setAdding] = useState(false)
  const [message, setMessage] = useState('')
  const grid = useRef(null)
  const addButton = useRef(null)
  const focus = useRef('') // The widget whose handle gets the focus after the next change.
  const latest = useRef(layout)
  useEffect(() => { latest.current = layout }, [layout])

  const dirty = JSON.stringify(layout) !== JSON.stringify(saved)
  useEffect(() => { onDirty?.(dirty) }, [dirty, onDirty])
  const available = useMemo(() => new Map(widgets.map(widget => [widget.key, choices(widget)])), [widgets])

  useEffect(() => {
    if (!focus.current) return
    const handle = grid.current.querySelector(`[data-key="${focus.current}"] .widget-handle`)
    focus.current = ''
    handle?.focus({ preventScroll: true })
    handle?.closest('li').scrollIntoView({ block: 'nearest' })
  }, [layout])

  // Leaving with unsaved changes asks first.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    ask({ title: 'Leave without saving?', text: 'Your changes to the dashboard are not saved.', confirm: 'Leave', cancel: 'Keep editing', danger: true })
      .then(sure => (sure ? blocker.proceed() : blocker.reset()))
  }, [ask, blocker])
  useEffect(() => {
    if (!dirty) return
    const warn = event => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const place = useCallback((key, to) => {
    const list = latest.current.filter(item => item.key !== key)
    const at = Math.max(0, Math.min(list.length, to))
    if (latest.current.findIndex(item => item.key === key) === at) return
    list.splice(at, 0, latest.current.find(item => item.key === key))
    focus.current = key
    setLayout(list)
    setMessage(`${nameOf(key)} moved to place ${at + 1} of ${list.length}`)
  }, [])
  const patch = useCallback((key, change) => setLayout(list => list.map(item => (item.key === key ? { ...item, ...change } : item))), [])
  const width = useCallback((key, value) => {
    if (latest.current.find(item => item.key === key).width === value) return
    patch(key, { width: value })
    setMessage(`${nameOf(key)}: ${WIDTHS[value].toLowerCase()}`)
  }, [patch])

  const { drag, chip, start, resize } = useDrag({
    grid,
    onWidth: width,
    onMove: (key, target, side) => place(key, layout.filter(item => item.key !== key).findIndex(item => item.key === target) + (side === 'after' ? 1 : 0)),
  })

  // The same object every time, so a change to one widget does not draw the others again.
  const on = useMemo(() => ({
    drag: start,
    resize,
    width,
    keys(event, key) {
      const at = latest.current.findIndex(item => item.key === key)
      const to = { ArrowUp: at - 1, ArrowLeft: at - 1, ArrowDown: at + 1, ArrowRight: at + 1, Home: 0, End: latest.current.length - 1 }[event.key]
      if (to === undefined) return
      event.preventDefault()
      place(key, to)
    },
    hide(key) {
      const hidden = !latest.current.find(item => item.key === key).hidden
      patch(key, { hidden })
      setMessage(`${nameOf(key)} ${hidden ? 'hidden' : 'shown'}`)
    },
    remove(key) {
      const list = latest.current.filter(item => item.key !== key)
      const at = latest.current.findIndex(item => item.key === key)
      focus.current = (list[at] || list.at(-1))?.key || ''
      if (!focus.current) addButton.current.focus()
      setLayout(list)
      setMessage(`${nameOf(key)} removed. You can add it again with Add widget.`)
    },
    async settings(item) {
      const values = await ask({
        title: `${nameOf(item.key)} settings`,
        confirm: 'Apply',
        fields: available.get(item.key).map(setting => ({ key: setting.key, label: setting.label, type: 'select', required: true, value: item.settings[setting.key], options: setting.options.map(([value, label]) => ({ value, label })) })),
      })
      if (!values) return
      patch(item.key, { settings: { ...item.settings, ...values } })
      setMessage(`${nameOf(item.key)} settings changed`)
    },
  }), [start, resize, width, place, patch, ask, available])

  const added = useRef('')
  const add = key => {
    added.current = key
    setLayout(list => [...list, newItem(key)])
  }
  function closeLibrary() {
    setAdding(false)
    if (!added.current) return
    focus.current = added.current
    added.current = ''
    setLayout(list => [...list]) // Runs the focus effect now that the dialog is gone.
  }

  async function stop() {
    if (dirty && !await ask({ title: 'Cancel your changes?', text: 'The dashboard goes back to how it was saved.', confirm: 'Cancel changes', cancel: 'Keep editing', danger: true })) return
    setLayout(saved)
    cancel?.()
  }

  async function restore() {
    if (!await ask({ title: reset.title, text: reset.text, confirm: reset.label, danger: true })) return
    const answer = await action.run(reset.run, 'Default restored')
    if (answer) setLayout(answer.layout)
  }

  return (
    <>
      <div className="dash-bar" role="group" aria-label="Edit dashboard">
        <button ref={addButton} type="button" className="btn" onClick={() => setAdding(true)}><Plus size={18} aria-hidden="true" />Add widget</button>
        <button type="button" className="btn" disabled={action.busy || reset.off} onClick={restore}><RotateCcw size={18} aria-hidden="true" />{reset.label}</button>
        <span className="dash-gap" />
        {dirty && <span className="help">Not saved yet</span>}
        <button type="button" className="btn" disabled={action.busy || (!cancel && !dirty)} onClick={stop}>Cancel changes</button>
        <button type="button" className="btn primary" disabled={action.busy || !dirty} onClick={() => action.run(() => save(layout), 'Dashboard saved')}>Save changes</button>
      </div>
      <p className="help" id="move-help">Drag a widget by its handle, or select the handle and press the arrow keys.</p>
      <p className="visually-hidden" role="status">{message}</p>

      {layout.length === 0 && <div className="card empty"><h2>No widgets</h2><p>Choose Add widget to start.</p></div>}
      <div className="dash">
        <ul ref={grid} className="dash-grid editing" data-dragging={Boolean(drag) || undefined}>
          {layout.map(item => (
            <Widget key={item.key} item={item} on={on} options={available.get(item.key) || []} live={live} dragged={drag?.key === item.key}
              drop={drag?.spot?.key === item.key && drag.key !== item.key ? `${drag.spot.side}${drag.spot.wide ? ' wide' : ''}` : ''} />
          ))}
        </ul>
      </div>
      {drag && <div ref={chip} className="drag-chip" aria-hidden="true">{nameOf(drag.key)}</div>}
      {adding && <WidgetLibrary widgets={widgets.filter(widget => layout.every(item => item.key !== widget.key))} add={add} close={closeLibrary} />}
    </>
  )
}
