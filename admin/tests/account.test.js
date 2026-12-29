import assert from 'node:assert/strict'
import test from 'node:test'
import { useAccount } from '../../src/account.js'

const token = async () => 'a-token'
const person = { id: '1', email: 'a@example.com', full_name: 'A Person', role: 'user' }
const state = () => { const { clerkId, person, code } = useAccount.getState(); return { clerkId, person, code } }
const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body })
const answer = (status, body) => { globalThis.fetch = async () => reply(body, status) }

test('signing in saves the account with the Clerk session', async () => {
  let sent
  globalThis.fetch = async (url, options) => { sent = { url, ...options.headers }; return reply({ item: person }) }
  await useAccount.getState().save('user_a', token)
  assert.deepEqual(sent, { url: '/api/me', Authorization: 'Bearer a-token' })
  assert.deepEqual(state(), { clerkId: 'user_a', person, code: null })
})

test('failures are reported, and trying again clears them', async () => {
  answer(409, { error: 'Taken' })
  await useAccount.getState().save('user_a', token)
  assert.deepEqual(state(), { clerkId: 'user_a', person: null, code: 409 })
  answer(200, {})
  await useAccount.getState().save('user_a', token)
  assert.equal(state().code, 502)
  globalThis.fetch = async () => { throw new TypeError('no connection') }
  await useAccount.getState().save('user_a', token)
  assert.equal(state().code, 'offline')
  answer(200, { item: person })
  await useAccount.getState().save('user_a', token)
  assert.deepEqual(state(), { clerkId: 'user_a', person, code: null })
})

test('a late answer never shows after signing out', async () => {
  let finish
  globalThis.fetch = () => new Promise(resolve => { finish = () => resolve(reply({ item: person })) })
  const saving = useAccount.getState().save('user_a', token)
  await new Promise(resolve => setTimeout(resolve))
  useAccount.getState().clear()
  finish()
  await saving
  assert.deepEqual(state(), { clerkId: null, person: null, code: null })
})
