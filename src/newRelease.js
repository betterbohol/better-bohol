import { lazy } from 'react'

// A release removes the files of the one before. A tab that was open then asks for a file that is
// gone, and Vite says so with vite:preloadError. The page is then loaded again, in the new release.
// Once for each release, so that a file that is really missing cannot reload the page in a loop.
// release: any text that differs between two releases.
export function reloadForNewRelease(release) {
  const key = `reloaded-${release}`
  let reloading = false
  window.addEventListener('vite:preloadError', event => {
    if (!reloading) {
      if (!navigator.onLine) return
      try {
        if (sessionStorage.getItem(key)) return
        sessionStorage.setItem(key, 'yes')
      } catch {
        return // Nothing can remember the reload, so the error page is shown.
      }
      reloading = true
    }
    event.preventDefault()
    window.location.reload()
  })
}

// Like lazy(). Nothing arrives when the page is about to reload: the loading text stays until then.
export const lazyFile = load => lazy(() => load().then(file => file ?? new Promise(() => {})))
