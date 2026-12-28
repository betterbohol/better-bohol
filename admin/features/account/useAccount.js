import { useState } from 'react'
import { describeUser } from '../../core/permissions.js'
import { updateProfile } from '../../core/services/authService.js'
import { useAction, useSession } from '../../shared/hooks.js'

export function useAccount() {
  const user = useSession()
  const action = useAction()
  const [name, setName] = useState(user.name)

  return {
    name, setName,
    busy: action.busy,
    error: action.errors.name,
    changed: name.trim() !== user.name,
    facts: [
      ['Email', user.email],
      ['Role', describeUser(user)],
      ['Works in', user.office === 'all' ? 'All offices' : user.office],
    ],
    save: async event => {
      event.preventDefault()
      const saved = await action.run(() => updateProfile({ name }), 'Name saved')
      if (saved) setName(saved.name)
    },
  }
}
