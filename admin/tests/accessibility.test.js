import assert from 'node:assert/strict'
import test from 'node:test'

// The store reads the browser's storage as it loads, so the stand-ins come first.
const saved = new Map([['accessibility', '{"text":"large"}']])
const storage = { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value), removeItem: key => saved.delete(key) }
Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
const dataset = {}
globalThis.document = { documentElement: { dataset } }
const { useAccessibility } = await import('../../src/accessibility.js')

test('accessibility choices are read, changed, saved and reset', () => {
  const { change, reset } = useAccessibility.getState()
  assert.deepEqual(useAccessibility.getState().settings, { text: 'large' })

  change({ contrast: 'on' })
  assert.deepEqual(dataset, { text: 'large', contrast: 'on' })
  assert.equal(saved.get('accessibility'), '{"text":"large","contrast":"on"}')

  change({ text: '' })
  assert.deepEqual(dataset, { contrast: 'on' })
  assert.equal(saved.get('accessibility'), '{"contrast":"on"}')

  reset()
  assert.deepEqual(dataset, {})
  assert.equal(saved.has('accessibility'), false)
})
