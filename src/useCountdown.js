import { useEffect, useState } from 'react'

// A countdown in seconds for "wait before doing this again" buttons.
// Clerk rate-limits code requests server-side; this only keeps a busy finger
// from spending them, so the value stays conservative.
export function useCountdown(from) {
  const [left, setLeft] = useState(0)
  useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft(value => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return [left, () => setLeft(from)]
}

// "9:58" — how the code-expiry and resend clocks read.
export function formatClock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
