import { useState } from 'react'
import * as site from '../../core/services/siteService.js'
import { useAction, useFeedback } from '../../shared/hooks.js'

const blank = { title: '', alt: '', caption: '', credit: '', consent: 'none-needed', src: '', fileName: '', tags: [] }

// Shrinks the picture so it fits in this browser's storage. A real system uploads the original.
function shrink(file, width = 960) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new window.Image()
    image.onload = () => {
      const scale = Math.min(1, width / image.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * scale)
      canvas.height = Math.round(image.height * scale)
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      // JPEG has no transparency and would turn it black, so only photos that are already JPEG stay JPEG.
      resolve(canvas.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp', 0.8))
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('This file is not a picture that can be opened. Use a JPG, PNG or WebP file.'))
    }
    image.src = url
  })
}

export function useMedia() {
  const { ask } = useFeedback()
  const action = useAction()
  const [form, setForm] = useState(null)

  async function choose(file) {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 8_000_000) {
      action.setErrors({ src: 'Choose a picture under 8 MB.' })
      return
    }
    const src = await action.run(() => shrink(file))
    if (src) setForm(current => ({ ...current, src, fileName: file.name, title: current.title || file.name.replace(/\.\w+$/, '') }))
  }

  async function save(event) {
    event.preventDefault()
    if (await action.run(() => site.saveMedia(form), form.id ? 'Picture saved' : 'Picture added')) setForm(null)
  }

  async function remove(item) {
    const sure = await ask({ title: `Delete “${item.title}”?`, text: 'This cannot be undone.', confirm: 'Delete picture', danger: true })
    if (sure && await action.run(() => site.removeMedia(item.id), 'Picture deleted')) setForm(null)
  }

  return {
    form, busy: action.busy, errors: action.errors, choose, save, remove,
    open: item => { action.setErrors({}); setForm(item ? { ...item } : { ...blank }) },
    close: () => setForm(null),
    set: key => value => setForm(current => ({ ...current, [key]: value })),
    archive: item => action.run(() => site.archiveMedia(item.id, !item.archived), item.archived ? 'Picture restored' : 'Picture archived'),
  }
}
