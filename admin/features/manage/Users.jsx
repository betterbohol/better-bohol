// People, their roles, extra duties and custom permissions.
import { CirclePause, CirclePlay, Ellipsis, Pencil, Plus, UserMinus } from 'lucide-react'
import { ABOUT, DUTIES, OFFICES, ROLES, TOWNS } from '../../core/constants.js'
import { useApi } from '../../../src/useApi.js'
import { getDb } from '../../core/db.js'
import { clerkProblem, joinPeople } from '../../core/people.js'
import { describeUser, isAdministrator, isContentAbility, PERMISSIONS, roleAllows } from '../../core/permissions.js'
import * as site from '../../core/services/siteService.js'
import DataList from '../../shared/DataList.jsx'
import { Field } from '../../shared/Field.jsx'
import { useQuery, useSession } from '../../shared/hooks.js'
import Menu from '../../shared/Menu.jsx'
import { Badge, Card, date, Failure, Loading, PageHeader } from '../../shared/ui.jsx'
import { useUsers } from './useUsers.js'
import './manage.css'

const options = map => Object.entries(map).map(([value, label]) => ({ value, label }))
const explained = map => Object.entries(map).map(([value, label]) => ({ value, label: `${label}: ${ABOUT[value]}` }))
const states = { active: ['good', 'Active'], invited: ['info', 'Invited'], paused: ['neutral', 'Paused'], none: ['neutral', 'No access yet'] }

export default function Users() {
  const me = useSession()
  const users = useQuery(site.listUsers)
  const clerk = useApi('/api/admin/users')
  const form = useUsers()
  if (users.loading) return <Loading />
  if (users.error) return <Failure error={users.error} />
  // Administrators never get content, so there is nothing to choose.
  const choices = PERMISSIONS.filter(item => !(form.form && isAdministrator(form.form) && isContentAbility(item.key)))
  const groups = [...new Set(choices.map(item => item.group))]
  const people = clerk.data ? joinPeople(users.data, clerk.data.items) : users.data
  const pending = users.data.filter(person => person.pending)
  const { idleDays } = getDb().settings.people
  const idle = person => person.lastActiveAt && Date.now() - new Date(person.lastActiveAt).getTime() > Number(idleDays) * 86400000

  return (
    <>
      <PageHeader title="Users and roles" text="Give a role, add duties, and change single permissions when needed">
        <button type="button" className="btn primary" onClick={() => form.open()}><Plus size={18} aria-hidden="true" />Invite person</button>
      </PageHeader>

      {clerk.loading && <p className="help" role="status">Getting the accounts from Clerk…</p>}
      {clerk.code && (
        <div className="banner waiting" role="status">
          <p><strong>The accounts in Clerk cannot be shown.</strong> {clerkProblem(clerk.code)} Below are only the people this browser knows.</p>
          <button type="button" className="btn" onClick={clerk.retry}>Try again</button>
        </div>
      )}

      {pending.map(person => (
        <div className="banner waiting" key={person.id}>
          <p>{person.pending.byName} asked to make <strong>{person.name}</strong> {describeUser(person.pending)}.</p>
          {me.role === 'superadmin' && person.pending.by !== me.id && person.id !== me.id
            ? <button type="button" className="btn primary" disabled={form.busy} onClick={() => form.confirm(person, true)}>Confirm</button>
            : <p>A second Super Admin has to confirm.</p>}
          {me.role === 'superadmin' && <button type="button" className="btn" disabled={form.busy} onClick={() => form.confirm(person, false)}>Reject</button>}
        </div>
      ))}

      {form.form && (
        <Card title={form.form.id ? `Access for ${form.form.name}` : 'Invite a person'}>
          <form onSubmit={form.save} noValidate>
            {!form.form.id && (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-x-4">
                <Field field={{ key: 'name', label: 'Name', required: true }} value={form.form.name} error={form.errors.name} onChange={form.set('name')} />
                <Field field={{ key: 'email', label: 'Email', type: 'email', required: true }} value={form.form.email} error={form.errors.email} onChange={form.set('email')} />
              </div>
            )}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-x-4">
              <Field field={{ key: 'role', label: 'Role', type: 'select', options: explained(ROLES) }} value={form.form.role} error={form.errors.role} onChange={form.set('role')} />
              <Field field={{ key: 'office', label: 'Works in', type: 'select', options: [{ value: 'all', label: 'All offices' }, ...OFFICES, ...TOWNS] }} value={form.form.office} onChange={value => form.set('office')(value || 'all')} />
            </div>
            <Field field={{ key: 'duties', label: 'Extra duties', type: 'checks', options: explained(DUTIES) }} value={form.form.duties} onChange={form.set('duties')} />

            <fieldset className="mb-4 border-0 p-0">
              <legend className="font-semibold">Custom permissions</legend>
              <p className="help">“Follow role” is right for most people. Allow or block only what differs. Nobody can ever approve their own work.</p>
              {groups.map(group => (
                <div key={group}>
                  <h3 className="mt-4 mb-1 text-base">{group}</h3>
                  {choices.filter(item => item.group === group).map(item => {
                    const fromRole = roleAllows({ ...form.form, id: form.form.id || 'new' }, item.key)
                    const value = form.form.custom[item.key]
                    return (
                      <label className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-sm border-b border-(--line) px-2 py-1.5 ${value === undefined ? '' : 'bg-[#fff1cc]'}`} key={item.key}>
                        <span>{item.label}{item.sensitive && <span className="help">Needs a second Super Admin</span>}</span>
                        <select className="min-w-60" value={value === undefined ? '' : value ? 'allow' : 'block'} onChange={event => form.setPermission(item.key, event.target.value)}>
                          <option value="">Follow role ({fromRole ? 'allowed' : 'not allowed'})</option>
                          <option value="allow">Allow</option>
                          <option value="block">Block</option>
                        </select>
                      </label>
                    )
                  })}
                </div>
              ))}
            </fieldset>

            <div className="actions">
              <button type="submit" className="btn primary" disabled={form.busy}>{form.form.id ? 'Save access' : 'Send invite'}</button>
              <button type="button" className="btn" onClick={form.close}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      <DataList
        label="People"
        rows={people}
        tabs={clerk.data ? [
          { key: 'clerk', label: 'Accounts in Clerk', filter: person => person.inClerk },
          { key: 'invited', label: 'No account yet', filter: person => !person.inClerk },
        ] : undefined}
        searchText={person => `${person.name} ${person.email} ${describeUser(person)}`}
        filters={[{ key: 'role', label: 'Role', options: options(ROLES), match: (person, value) => person.role === value }]}
        columns={[
          { key: 'name', label: 'Name', sort: person => person.name, render: person => <><strong>{person.name}</strong><span className="help">{person.email}</span></> },
          { key: 'role', label: 'Access', sort: person => ROLES[person.role] || '', render: person => (person.role ? <>{describeUser(person)}<span className="help">{person.office === 'all' ? 'All offices' : person.office}</span></> : 'None') },
          {
            key: 'status', label: 'Account', sort: person => person.status,
            render: person => (
              <>
                <Badge dot tone={states[person.status][0]}>{states[person.status][1]}</Badge>
                {person.banned && <Badge tone="problem">Blocked in Clerk</Badge>}
                {!person.twoStep && <Badge tone="problem">No two-step sign-in</Badge>}
                {idle(person) && <Badge tone="waiting">Not seen in {idleDays} days</Badge>}
              </>
            ),
          },
          { key: 'seen', label: 'Last active', sort: person => person.lastActiveAt, render: person => date(person.lastActiveAt) },
          {
            key: 'actions', label: '', className: 'row-actions',
            render: person => {
              if (person.status === 'none') {
                if (!person.email) return <span className="help">Needs an email address in Clerk first</span>
                return <button type="button" className="btn" onClick={() => form.give(person)}><Plus size={14} aria-hidden="true" />Give access<span className="visually-hidden"> to {person.name}</span></button>
              }
              const reason = site.cannotManage(me, person)
              if (reason) return <span className="help">{reason}</span>
              const stays = site.mustStay(users.data, person)
              return (
                <>
                  <button type="button" className="btn" onClick={() => form.open(person)}><Pencil size={14} aria-hidden="true" />Edit access<span className="visually-hidden"> for {person.name}</span></button>
                  {stays && <span className="help" title={stays}>One of the last two Super Admins</span>}
                  {!stays && <Menu label={`More actions for ${person.name}`} trigger={<Ellipsis size={18} aria-hidden="true" />} groups={[
                    [person.status === 'paused'
                      ? { label: 'Resume account', icon: CirclePlay, onSelect: () => form.pause(person) }
                      : { label: 'Pause account', icon: CirclePause, onSelect: () => form.pause(person) }],
                    [{ label: 'Remove person', icon: UserMinus, danger: true, onSelect: () => form.remove(person) }],
                  ]} />}
                </>
              )
            },
          },
        ]}
        empty={{ title: 'No people' }}
      />
    </>
  )
}
