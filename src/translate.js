import { read, write } from './browserStorage.js'

// Pages are written in English. Google Translate turns them into the other languages in the
// visitor's browser. Google's script loads only after a visitor picks another language, as the
// Privacy and Cookie policies say. The codes are Google's.
export const languages = [
  { code: 'en', name: 'English' },
  { code: 'tl', name: 'Filipino' },
  { code: 'ceb', name: 'Cebuano' },
  { code: 'ilo', name: 'Ilokano' },
  { code: 'hil', name: 'Hiligaynon' },
  { code: 'war', name: 'Waray' },
  { code: 'zh-CN', name: '简体中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
]

const key = 'language'
const cookie = 'googtrans' // Google reads the language from this cookie.

const saved = read(key)
export const language = languages.some(({ code }) => code === saved) ? saved : 'en'

// Google can save its cookie for the whole domain too, so both are removed.
function clearCookie() {
  const domain = window.location.hostname.split('.').slice(-2).join('.')
  for (const place of ['', `; domain=.${domain}`]) document.cookie = `${cookie}=; path=/; max-age=0${place}`
}

// Reloading gives Google the original English text to work from. Answers false if it cannot be saved.
export function chooseLanguage(code) {
  if (!write(key, code === 'en' ? '' : code)) return false
  clearCookie()
  window.location.reload()
  return true
}

// Google replaces pieces of text that React still expects to find. Without this, React
// stops with an error when it later removes or moves one of them.
function tolerateMissingNodes() {
  const { insertBefore, removeChild } = window.Node.prototype
  window.Node.prototype.removeChild = function (child) {
    return child.parentNode === this ? removeChild.call(this, child) : child
  }
  window.Node.prototype.insertBefore = function (node, before) {
    return insertBefore.call(this, node, before?.parentNode === this ? before : null)
  }
}

let started = false
export function startTranslation(onError) {
  if (started || language === 'en') return
  started = true
  tolerateMissingNodes()
  clearCookie()
  document.cookie = `${cookie}=/en/${language}; path=/; SameSite=Lax`

  const holder = document.createElement('div') // Google's own language list, which stays hidden
  holder.id = 'google-translate'
  holder.hidden = true
  document.body.append(holder)
  window.startGoogleTranslate = () => new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, holder.id)

  const script = document.createElement('script')
  script.src = 'https://translate.google.com/translate_a/element.js?cb=startGoogleTranslate'
  script.onerror = onError
  document.head.append(script)
}
