// Joins the accounts in Clerk with the access that was given here. Clerk knows who exists, we know what they may do.

// accounts: the answer of GET /api/admin/users. An invited person has no Clerk id yet, so email also matches.
export function joinPeople(people, accounts) {
  const left = new Set(people)
  const rows = accounts.map(account => {
    const email = account.email.toLowerCase()
    const known = people.find(person => person.id === account.id) || people.find(person => left.has(person) && email && person.email.toLowerCase() === email)
    left.delete(known)
    const seen = [known?.lastActiveAt, account.last_active_at].filter(Boolean).sort().at(-1) || ''
    return {
      ...(known || { id: account.id, role: '', office: '', duties: [], custom: {}, status: 'none', pending: null }),
      name: account.full_name || account.username || known?.name || account.email || 'No name',
      email: account.email, twoStep: account.two_step, banned: account.banned, lastActiveAt: seen, inClerk: true,
    }
  })
  return [...rows, ...[...left].map(person => ({ ...person, inClerk: false }))]
}

// Why the list from Clerk is missing, from the code useApi gives.
export const clerkProblem = code => ({
  401: 'The server does not know you are signed in. Sign out and in again.',
  403: 'The server does not know you as an administrator yet, so it does not show who has an account.',
  404: 'The server cannot list the accounts yet.',
  503: 'The server is not connected to Clerk or its database yet.',
  offline: 'There is no connection to the server.',
}[code] || 'The server could not get the accounts from Clerk.')
