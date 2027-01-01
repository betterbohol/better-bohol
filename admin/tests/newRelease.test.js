import assert from 'node:assert/strict'
import test from 'node:test'
import { reloadForNewRelease } from '../../src/newRelease.js'

// One tab. Its storage stays when the page is loaded again, its listeners do not.
function openTab({ onLine = true, blocked = false } = {}) {
  const saved = new Map()
  const stand = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true })
  stand('navigator', { onLine })
  stand('sessionStorage', {
    getItem: key => { if (blocked) throw new Error('blocked'); return saved.get(key) ?? null },
    setItem: (key, value) => saved.set(key, value),
  })
  return release => {
    let reloads = 0
    const page = Object.assign(new globalThis.EventTarget(), { location: { reload: () => { reloads++ } } })
    stand('window', page)
    reloadForNewRelease(release)
    return () => {
      const before = reloads
      const handled = !page.dispatchEvent(new globalThis.Event('vite:preloadError', { cancelable: true }))
      assert.equal(handled, reloads > before) // Either the page reloads or the error is shown.
      return handled
    }
  }
}

test('a missing file reloads the page once for each release', () => {
  const load = openTab()
  assert.equal(load('one')(), true)
  const second = load('two')
  assert.equal(second(), true)
  assert.equal(second(), true, 'a second missing file of the page that is already leaving')
  assert.equal(load('two')(), false, 'the same release again')
  assert.equal(load('one')(), false, 'an older release that was served once more')
  assert.equal(load('three')(), true)
})

test('no reload without a connection or without a way to remember it', () => {
  assert.equal(openTab({ onLine: false })('one')(), false)
  assert.equal(openTab({ blocked: true })('one')(), false)
})
