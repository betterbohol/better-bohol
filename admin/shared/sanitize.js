// Keeps only the formatting the editor makes. The server must clean rich text again before saving it.
const ALLOWED = new Set(['P', 'BR', 'H2', 'H3', 'UL', 'OL', 'LI', 'STRONG', 'EM', 'U', 'S', 'A', 'BLOCKQUOTE', 'IMG', 'HR'])

export function sanitize(html) {
  const document = new DOMParser().parseFromString(String(html || ''), 'text/html')
  const walk = node => {
    for (const child of [...node.children]) {
      walk(child)
      if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(child.tagName)) child.remove()
      else if (!ALLOWED.has(child.tagName)) child.replaceWith(...child.childNodes)
      else {
        for (const { name, value } of [...child.attributes]) {
          const link = child.tagName === 'A' && name === 'href' && /^(https?:|mailto:|tel:|\/|#)/i.test(value)
          const picture = child.tagName === 'IMG' && ((name === 'src' && /^(https?:|data:image\/)/i.test(value)) || name === 'alt')
          if (!link && !picture) child.removeAttribute(name)
        }
        if (child.tagName === 'A') child.setAttribute('rel', 'noopener noreferrer')
      }
    }
  }
  walk(document.body)
  return document.body.innerHTML
}
