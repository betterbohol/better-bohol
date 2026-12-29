import { EditorContent } from '@tiptap/react'
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, Underline, Undo2 } from 'lucide-react'
import { useFeedback } from './hooks.js'
import { useRichText } from './useRichText.js'

const marks = [
  ['bold', 'Bold', Bold, chain => chain.toggleBold()],
  ['italic', 'Italic', Italic, chain => chain.toggleItalic()],
  ['underline', 'Underline', Underline, chain => chain.toggleUnderline()],
  ['h2', 'Heading', Heading2, chain => chain.toggleHeading({ level: 2 })],
  ['h3', 'Small heading', Heading3, chain => chain.toggleHeading({ level: 3 })],
  ['bulletList', 'Bulleted list', List, chain => chain.toggleBulletList()],
  ['orderedList', 'Numbered list', ListOrdered, chain => chain.toggleOrderedList()],
  ['blockquote', 'Quote', Quote, chain => chain.toggleBlockquote()],
]

export default function RichText({ label, value, onChange, disabled, error, media }) {
  const { editor, active } = useRichText({ value, onChange, disabled, attributes: { 'aria-label': label } })
  const { ask } = useFeedback()
  if (!editor) return null

  const run = command => command(editor.chain().focus()).run()

  async function link() {
    const values = await ask({
      title: 'Link',
      fields: [{ key: 'href', label: 'Address', type: 'url', value: editor.getAttributes('link').href || 'https://', help: 'Leave empty to remove the link.' }],
      confirm: 'Apply',
    })
    if (!values) return
    const href = values.href.trim()
    if (!href || href === 'https://') run(chain => chain.extendMarkRange('link').unsetLink())
    else if (editor.state.selection.empty && !editor.isActive('link')) run(chain => chain.insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }))
    else run(chain => chain.extendMarkRange('link').setLink({ href }))
  }

  async function picture() {
    const usable = media.filter(item => !item.archived && item.alt && item.consent !== 'missing')
    const values = await ask({
      title: 'Insert a picture',
      text: 'Only pictures with a description and consent are listed. Add new ones in Media.',
      fields: [{ key: 'id', label: 'Picture', type: 'select', required: true, options: usable.map(item => ({ value: item.id, label: item.title })) }],
      confirm: 'Insert',
    })
    const item = values && usable.find(entry => entry.id === values.id)
    if (item) run(chain => chain.setImage({ src: item.src, alt: item.alt }))
  }

  const button = (key, name, Icon, onClick, extra = {}) => (
    <button key={key} type="button" className="icon-btn" aria-label={name} title={name} disabled={disabled} onClick={onClick} {...extra}>
      <Icon size={18} aria-hidden="true" />
    </button>
  )

  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className={`rich ${error ? 'invalid' : ''}`}>
        <div className="rich-tools" role="toolbar" aria-label={`${label} formatting`}>
          {marks.map(([key, name, Icon, command]) => button(key, name, Icon, () => run(command), { 'aria-pressed': Boolean(active[key]) }))}
          {button('link', 'Link', Link2, link, { 'aria-pressed': Boolean(active.link) })}
          {media && button('image', 'Insert picture', ImagePlus, picture)}
          {button('undo', 'Undo', Undo2, () => run(chain => chain.undo()), { disabled: disabled || !active.canUndo })}
          {button('redo', 'Redo', Redo2, () => run(chain => chain.redo()), { disabled: disabled || !active.canRedo })}
        </div>
        <EditorContent editor={editor} />
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  )
}
