import { useRef } from 'react'

// Six single-digit boxes that behave like one code field: typing moves on,
// Backspace steps back, the arrows walk, and pasting a code fills the boxes.
// The length stays a local constant on purpose: exporting a constant from a
// JSX file crashes the production bundler (vite 8.4.6) when another module
// imports it alongside the default export.
const OTP_LENGTH = 6

export default function OtpInput({ value, onChange, disabled }) {
  const boxes = useRef([])
  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => value[i] ?? '')

  function writeAt(index, text) {
    const next = [...digits]
    // split first: the digits must be an array — strings have no forEach.
    const chars = text.replace(/\D/g, '').split('').slice(0, OTP_LENGTH - index)
    if (!chars.length) next[index] = ''
    else chars.forEach((char, offset) => { next[index + offset] = char })
    onChange(next)
    if (chars.length) boxes.current[Math.min(index + chars.length, OTP_LENGTH - 1)]?.focus()
  }

  // Pasting is handled here instead of letting the browser insert the text
  // into one box. A whole code lands from the first box; a shorter run starts
  // at the box you were on. Works for "123456", "123-456" and copied emails.
  function onPaste(event, index) {
    event.preventDefault()
    const chars = event.clipboardData.getData('text').replace(/\D/g, '').split('').slice(0, OTP_LENGTH)
    if (!chars.length) return
    const start = chars.length >= OTP_LENGTH ? 0 : index
    const next = [...digits]
    chars.forEach((char, offset) => { next[start + offset] = char })
    onChange(next)
    boxes.current[Math.min(start + chars.length, OTP_LENGTH - 1)]?.focus()
  }

  function onKeyDown(event, index) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault()
      const next = [...digits]
      next[index - 1] = ''
      onChange(next)
      boxes.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index > 0) { event.preventDefault(); boxes.current[index - 1]?.focus() }
    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) { event.preventDefault(); boxes.current[index + 1]?.focus() }
  }

  return (
    <div className="otp" role="group" aria-label="Verification code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={element => { boxes.current[index] = element }}
          className="otp-box"
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
          value={digit}
          disabled={disabled}
          onChange={event => writeAt(index, event.target.value)}
          onKeyDown={event => onKeyDown(event, index)}
          onPaste={event => onPaste(event, index)}
          onFocus={event => event.target.select()}
        />
      ))}
    </div>
  )
}
