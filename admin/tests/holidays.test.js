import test from 'node:test'
import assert from 'node:assert/strict'
import { holidayYear, holidays } from '../../src/data/bohol.js'

test('every holiday date is in the holiday year', () => {
  assert.ok(holidays.length > 0)
  for (const holiday of holidays) {
    assert.ok(holiday.date.startsWith(`${holidayYear}-`), holiday.date)
  }
})

test('holidays are in date order', () => {
  const dates = holidays.map(holiday => holiday.date)
  assert.deepEqual(dates, [...dates].sort())
})
