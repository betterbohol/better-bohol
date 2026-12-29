# Better Bohol admin prototype

A working frontend prototype of the staff admin. It asks for a sign-in, but that sign-in is only a prototype gate, not real access control: anyone who can sign in gets the same demo people and roles. There is no backend: all data is sample data, kept in the browser that opens it. **Do not enter real people's personal details** (names, phone numbers, applications) anywhere in the admin yet.

## Run it

```sh
npm install
npm run dev
```

Open http://localhost:3000/admin. With a Clerk key in `.env`, sign in with Clerk; you then start as the first demo person. Locally, use a `pk_test_` key, because Clerk accepts live keys only on the live site.

Without a Clerk key, the demo sign-in opens instead. Use any demo account on that page, the password shown there, and the demo code shown on the next step. These accounts are public and protect nothing.

- **View as** in the header switches between demo people, to try each role.
- **Settings, Reset sample data** puts everything back.
- `npm test` checks the workflow and permission rules. `npm run lint` checks the code.

## In production

The admin is part of every build. `/admin` asks for a Clerk sign-in, but anyone can create an account, and everyone gets the same demo people and roles, so the sign-in does not limit who may open the admin. Changes stay in that visitor's browser. Do not enter real people's details yet. Before the admin handles real data, the backend must check who is asking and what they may do.

## Where things are

| Folder | What it holds |
| --- | --- |
| `core/` | Rules and data, with no React: content types, workflow, permissions, sample data |
| `core/services/` | The only way screens read or change data |
| `shared/` | Pieces every screen uses: list, form field, editor, menu, dialogs, preview |
| `features/` | One folder per area. `Name.jsx` is the view, `useName.js` the logic, `.css` the styles |
| `tests/` | Rule tests |

To add a field to a content type, change `core/contentTypes.js`. The list, editor, validation, review and preview all read from it.

## Rules it follows

- Draft, In review, Approved, Published, Archived. Alerts go live when a second person confirms them.
- Nobody approves their own work. When an item is unpublished, restored or set back to an older version, everyone who wrote it before still counts as a writer.
- People who work in one office only write for that office.
- Editing a published item changes a draft. Visitors keep seeing the published copy until the change is approved and published.
- A person has one role, one office or all offices, extra duties, and custom permissions when the role does not fit.
- Giving administrator access or a sensitive permission needs a second Super Admin. So does deleting published content for good.
- The last two Super Admins cannot be paused, removed or given a lower role, because each needs the other to confirm changes.

The second-person rules for alerts, administrators and deletion are proposals and can still change.

## Connecting a real backend

Every function in `core/services/` already returns a promise, so each can become one API call without changing the screens. The backend must then also:

- Check every permission in `core/permissions.js` itself. Hiding a button is not protection.
- Handle sign-in, two-step sign-in and sessions. The demo sign-in is not secure.
- Clean rich text before saving and before showing it. `shared/sanitize.js` only runs in the browser.
- Store files. The prototype keeps pictures in the browser, and only the names of documents.
- Run scheduled publishing and alert end times. Here they run only while the admin is open.

For layout, color and components, see the [admin design guide](../docs/design-system/design-system.md).
