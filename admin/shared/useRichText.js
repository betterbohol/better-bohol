import Image from '@tiptap/extension-image'
import { useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect } from 'react'

const extensions = [
  StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true, defaultProtocol: 'https' } }),
  Image.configure({ allowBase64: true }),
]

export function useRichText({ value, onChange, disabled, attributes }) {
  const editor = useEditor({
    extensions,
    content: value || '',
    editable: !disabled,
    editorProps: { attributes: { class: 'rich-area', role: 'textbox', 'aria-multiline': 'true', ...attributes } },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? '' : current.getHTML()),
  })

  useEffect(() => { editor?.setEditable(!disabled, false) }, [editor, disabled])

  // Follow changes made outside the editor, such as loading a newer version.
  useEffect(() => {
    if (editor && value !== (editor.isEmpty ? '' : editor.getHTML())) editor.commands.setContent(value || '', { emitUpdate: false })
  }, [editor, value])

  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => current && {
      bold: current.isActive('bold'), italic: current.isActive('italic'), underline: current.isActive('underline'),
      h2: current.isActive('heading', { level: 2 }), h3: current.isActive('heading', { level: 3 }),
      bulletList: current.isActive('bulletList'), orderedList: current.isActive('orderedList'),
      blockquote: current.isActive('blockquote'), link: current.isActive('link'),
      canUndo: current.can().undo(), canRedo: current.can().redo(),
    },
  })

  return { editor, active: active || {} }
}
