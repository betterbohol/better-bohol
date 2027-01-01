import assert from 'node:assert/strict'
import test from 'node:test'
import { answerFor, dropAnswer, forgetOthers, keepAnswer } from '../../src/apiAnswers.js'

test('an answer is shown only to the person who got it, and a public one to everybody', () => {
  keepAnswer({ url: '/api/me', person: 'ana', data: 'Ana' })
  keepAnswer({ url: '/api/news', person: '', data: 'News' })

  assert.equal(answerFor('/api/me', 'ana').data, 'Ana')
  for (const person of ['', 'ben']) assert.equal(answerFor('/api/me', person), undefined, person || 'nobody')
  for (const person of ['', 'ana', 'ben']) assert.equal(answerFor('/api/news', person).data, 'News')
  assert.equal(answerFor('/api/weather', 'ana'), undefined)

  forgetOthers('ana')
  assert.equal(answerFor('/api/me', 'ana').data, 'Ana')
  forgetOthers('')
  assert.equal(answerFor('/api/me', 'ana'), undefined, 'forgotten, not only hidden')
  assert.equal(answerFor('/api/news', 'ana').data, 'News')

  dropAnswer('/api/news')
  assert.equal(answerFor('/api/news', ''), undefined)
})
