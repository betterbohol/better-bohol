// Old and new text in one place: removed words struck through, new words highlighted.
import { changedFields } from '../../core/changes.js'
import { listMedia } from '../../core/services/siteService.js'
import { useQuery } from '../../shared/hooks.js'

export default function Changes({ type, before, after }) {
  const media = useQuery(listMedia)
  if (media.loading) return null
  const changes = changedFields(type, before, after, media.data)
  if (!changes.length) return <p>No differences.</p>
  return (
    <dl className="diff">
      {changes.map(change => (
        <div key={change.label}>
          <dt>{change.label}</dt>
          <dd>
            {change.parts.map((part, index) => {
              if (part.type === 'added') return <ins key={index}>{part.text}</ins>
              if (part.type === 'removed') return <del key={index}>{part.text}</del>
              return <span key={index}>{part.text}</span>
            })}
          </dd>
        </div>
      ))}
    </dl>
  )
}
