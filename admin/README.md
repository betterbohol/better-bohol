# Better Bohol admin prototype

A working frontend prototype of the staff admin. There is no backend: all data is sample data, kept in the browser that opens it.

## Run it

```sh
npm install
npm run dev
```

Open http://localhost:3000/admin/login. Use any demo account on that page, the password shown there, and the demo code shown on the next step. These accounts are for development only and protect nothing.

- **View as** in the header switches between demo people, to try each role.
- **Settings, Reset sample data** puts everything back.
- `npm test` checks the workflow and permission rules. `npm run lint` checks the code.

## Not in production

`src/App.jsx` loads the admin only in development, or when `VITE_ADMIN_PROTOTYPE=true` is set for a build. A normal build leaves it out. Set the flag only for a preview site: anyone who opens that site can sign in with the demo accounts.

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
- Nobody approves their own work.
- Editing a published item changes a draft. Visitors keep seeing the published copy until the change is approved and published.
- A person has one role, one office or all offices, extra duties, and custom permissions when the role does not fit.
- Giving administrator access or a sensitive permission needs a second Super Admin. So does deleting published content for good.

The second-person rules for alerts, administrators and deletion are proposals and can still change.

## Connecting a real backend

Every function in `core/services/` already returns a promise, so each can become one API call without changing the screens. The backend must then also:

- Check every permission in `core/permissions.js` itself. Hiding a button is not protection.
- Handle sign-in, two-step sign-in and sessions. The demo sign-in is not secure.
- Clean rich text before saving and before showing it. `shared/sanitize.js` only runs in the browser.
- Store files. The prototype keeps pictures in the browser, and only the names of documents.
- Run scheduled publishing and alert end times. Here they run only while the admin is open.

For layout, color and components, see the [admin design guide](../docs/design-system/design-system.md).
