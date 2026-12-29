# API reference

Every address, field, error and rule, for looking things up. New here? Start with the [API guide](api.md).

- **Live** means it works today. The live addresses are also described at <https://api.betterbohol.org/api/docs>.
- **Planned** means it is a proposal, taken from what the dashboard already does. Agree on it in the backend repository before building it, then update this page.

[Basics](#basics) · [Public addresses](#public-addresses) · [Admin addresses](#admin-addresses) · [Data](#data) · [Rules the server must check](#rules-the-server-must-check) · [Screens to change](#screens-to-change) · [Other services](#other-services)

## Basics

### Address

Pages always ask for a path that starts with `/api`, never a full address:

| Where | What sends `/api` to the backend |
| --- | --- |
| betterbohol.org | `rewrites` in [vercel.json](../vercel.json), to `https://api.betterbohol.org` |
| Your computer | `proxy` in [vite.config.js](../vite.config.js), to `API_URL` or `http://localhost:4000` |

The browser only sees one website, so no CORS settings are needed.

### Sign-in

Signed-in requests carry the Clerk session. The backend verifies it on every request:

```http
Authorization: Bearer <token from Clerk's getToken()>
```

Tokens last about a minute. Ask Clerk for one before each request, and never store it. Answers that depend on who is asking must be sent with `Cache-Control: no-store`.

### Answers

JSON, in UTF-8. Dates are ISO 8601 in UTC, such as `2026-12-29T04:15:00.000Z`; the website shows them in Philippine time.

| Kind | Shape |
| --- | --- |
| One thing | `{ "item": { … } }` |
| A list | `{ "items": [ … ] }` |
| A long list (planned) | `{ "items": [ … ], "total": 214, "next": "cursor or null" }`, asked for with `?limit=50&after=<cursor>` |
| Deleted (planned) | `204`, with no body |

`GET /api/weather` is older and answers without `item`.

### Errors

Today an error is `{ "error": "A message written for visitors." }`. The admin also needs a `code`, to know what to do next, and `fields`, to mark what to fix:

```json
{
  "error": "Fix the marked fields, then try again.",
  "code": "invalid",
  "fields": { "title": "Add a title before saving." }
}
```

These are the codes the screens already use, in `ServiceError`:

| Status | `code` | When |
| --- | --- | --- |
| 400 | `invalid` | A field is missing or wrong. `fields` names each one. |
| 401 | `signed-out` | No session, or it ended. The editor keeps the text on the device. |
| 403 | `forbidden` | Signed in, but not allowed |
| 404 | `missing` | It does not exist, or was deleted |
| 409 | `conflict` | Someone saved a newer version. The editor offers both. |
| 409 | `state` | Not possible at this stage, such as publishing a draft |
| 409 | `in-use` | A picture that content still uses |
| 503 | `unavailable` | Something the server needs is not set up |

`offline` and `quota` come from the browser itself. For 429, 500, 502, 503 and 504, public pages use the texts in [src/data/errors.js](../src/data/errors.js).

## Public addresses

No sign-in. Answers can be cached. Only published content may ever appear here: never drafts, comments, names of staff, or contact details of residents.

| Address | Status | Answer | Used by |
| --- | --- | --- | --- |
| `GET /api/health` | Live | `{ status }` | Checks after a release |
| `GET /api/weather` | Live | `{ temperature, code, isDay }` | `src/components/Weather.jsx`, `src/pages/bohol/WeatherPage.jsx` |
| `GET /api/news` | Planned, already asked for | `{ items: [{ slug, title, summary, published_at }] }`, newest first | `src/components/NewsList.jsx` |
| `GET /api/news/:slug` | Planned, already asked for | `{ item: { slug, title, summary, body, published_at } }`, or 404 | `src/pages/Article.jsx` |
| `GET /api/services`, `/offices`, `/events`, `/documents` | Planned | `{ items }`, only what is listed | New pages, or in place of `src/data/` |
| `GET /api/services/:slug` and so on | Planned | `{ item }` | The same |
| `GET /api/alerts` | Planned | `{ items }`, only alerts that have not ended | A banner on every page |
| `POST /api/reports` | Planned | `201`, `{ item: { id } }` | A public form |

- The article page shows `body` as plain text. To show the formatted text the admin writes, the server must clean the HTML first, and `Article.jsx` must then change.
- Public addresses use `published_at`, while the admin's own data uses names like `liveAt`. Keep the public names: the website depends on them.
- `POST /api/reports` accepts text from anyone, so it needs a rate limit, size limits, and a privacy notice next to the form.

## Admin addresses

All **planned**, except `GET /api/me` and `GET /api/admin/users`. Each row is one function in [admin/core/services/](../admin/core/services/). `npm test` fails when a function is missing from this page.

"Who" is the permission to check, from [admin/core/permissions.js](../admin/core/permissions.js). Paths start with `/api/admin`.

### Account

| Function | Address | Send | Answer | Who |
| --- | --- | --- | --- | --- |
| `startSession` | `GET /api/me` (Live) | | `{ item: { id, email, full_name, role } }` | Anyone signed in |

The live answer has only two roles, `user` and `admin`. The admin needs the whole [person](#person): `role` with six values, `office`, `duties`, `custom` and `status`. A new account must start with **no** staff access. Today the admin treats everyone as Super Admin of their own browser, which is only safe because nothing leaves it.

### Content

In `contentService.js`. `:id` is any news article, service, office, event, document or alert.

| Function | Address | Send | Answer | Who |
| --- | --- | --- | --- | --- |
| `list` | `GET /content?type=news` | | `{ items: [Record] }` | `content.view` |
| `get` | `GET /content/:id` | | `{ item: Record }` | `content.view` |
| `create` | `POST /content` | `{ type, data }` | `201`, `{ item: Record }` | `content.create`, and `alert.manage` for alerts |
| `save` | `PATCH /content/:id` | `{ data, revision, note }` | `{ item: Record }`, or 409 `conflict` | `content.edit` |
| `submit` | `POST /content/:id/submit` | | `{ item: Record }` | `content.edit` |
| `addComment` | `POST /content/:id/comments` | `{ text, kind }` | `{ item: Record }` | `content.view` |
| `approve` | `POST /content/:id/approve` | | `{ item: Record }` | `content.review`, not a writer |
| `requestChanges` | `POST /content/:id/request-changes` | `{ comment }` | `{ item: Record }` | `content.review`, not a writer |
| `publish` | `POST /content/:id/publish` | `{ publishAt, takeDownAt }`, both optional | `{ item: Record }` | `content.publish` |
| `unpublish` | `POST /content/:id/unpublish` | | `{ item: Record }` | `content.publish` |
| `archive` | `POST /content/:id/archive` | `{ reason, replacementUrl }` | `{ item: Record }` | `content.publish` |
| `restore` | `POST /content/:id/restore` | | `{ item: Record }` | `content.publish` |
| `restoreVersion` | `POST /content/:id/versions/:n/restore` | | `{ item: Record }` | `content.edit` |
| `markChecked` | `POST /content/:id/checked` | | `{ item: Record }` | `content.publish` |
| `remove` | `DELETE /content/:id` | | `204` | `content.delete-draft`, never public |
| `requestDelete` | `POST /content/:id/delete-request` | | `{ item: Record }` | `content.delete-public` |
| `cancelDelete` | `DELETE /content/:id/delete-request` | | `{ item: Record }` | `content.delete-public` |
| `confirmDelete` | `POST /content/:id/delete-request/confirm` | | `204` | `content.delete-public`, a second person |
| `confirmAlert` | `POST /content/:id/confirm-alert` | | `{ item: Record }` | `alert.manage`, not a writer |
| `endAlert` | `POST /content/:id/end-alert` | | `{ item: Record }` | `alert.manage` |

For `publish`, no `publishAt` means now. Leaving out `takeDownAt` keeps the saved one, and `""` removes it.

`missingFields` stays in the browser: it only helps people fill in the form.

### Pictures

In `siteService.js`.

| Function | Address | Send | Answer | Who |
| --- | --- | --- | --- | --- |
| `listMedia` | `GET /media` | | `{ items: [Media] }` | `content.view` |
| `saveMedia`, new | `POST /media` | The file and `{ title, alt, caption, credit, consent, tags }`, as `multipart/form-data` | `201`, `{ item: Media }` | `media.upload` |
| `saveMedia`, existing | `PATCH /media/:id` | The same fields, without the file | `{ item: Media }` | `media.upload` |
| `archiveMedia` | `PATCH /media/:id` | `{ archived }` | `{ item: Media }` | `media.delete` |
| `removeMedia` | `DELETE /media/:id` | | `204`, or 409 `in-use` | `media.delete` |

`mediaUse` lists the content that uses a picture. The server needs the same check before it deletes one.

### Reports and applications

In `requestService.js`.

| Function | Address | Send | Answer | Who |
| --- | --- | --- | --- | --- |
| `listReports` | `GET /reports` | | `{ items: [Report] }`, **without** `contact` | `reports` |
| `getReport` | `GET /reports/:id` | | `{ item: Report }`, with `hasContact` in place of `contact` | `reports` |
| `createReport` | `POST /reports` | `{ title, details, category, office, town, name, phone }` | `201`, `{ item: Report }` | `reports` |
| `updateReport` | `PATCH /reports/:id` | Any of `{ status, category, office, assignee, duplicateOf }` | `{ item: Report }` | `reports` |
| `sendToOffice` | `POST /reports/:id/send` | | `{ item: Report }` | `reports` |
| `reply` | `POST /reports/:id/replies` | `{ text }` | `{ item: Report }` | `reports` |
| `addNote` | `POST /reports/:id/notes` | `{ text }` | `{ item: Report }` | `reports` |
| `showContact` | `POST /reports/:id/contact` | | `{ item: { name, phone } }`, and always logged | `reports` |
| `removeReport` | `DELETE /reports/:id` | `{ reason }` | `204` | `reports` |
| `listApplications` | `GET /applications` | | `{ items: [Application] }` | `applications` |
| `getApplication` | `GET /applications/:id` | | `{ item: Application }` | `applications` |
| `createApplication` | `POST /applications` | `{ applicant, service, office, legalDays }` | `201`, `{ item: Application }` | `applications` |
| `setApplication` | `PATCH /applications/:id` | `{ status, note }` | `{ item: Application }` | `applications` |
| `removeApplication` | `DELETE /applications/:id` | `{ reason }` | `204` | `applications` |

These hold personal information of residents, so build them last. `showContact` is a `POST` because it writes to the log and must never be cached.

### Outside data and town portals

In `siteService.js`.

| Function | Address | Send | Answer | Who |
| --- | --- | --- | --- | --- |
| `listConnections` | `GET /connections` | | `{ items: [Connection], matches: [Match] }` | `connections` |
| `saveConnection`, new | `POST /connections` | `{ name, url, purpose }` | `201`, `{ item: Connection }` | `connections` |
| `saveConnection`, existing | `PATCH /connections/:id` | The same | `{ item: Connection }` | `connections` |
| `toggleConnection` | `PATCH /connections/:id` | `{ enabled }` | `{ item: Connection }` | `connections` |
| `runConnection` | `POST /connections/:id/run` | | `202`, `{ item: Connection }` | `connections` |
| `resolveMatch` | `PATCH /matches/:id` | `{ town }` | `{ item: Match }` | `connections` |
| `removeConnection` | `DELETE /connections/:id` | | `204` | `connections` |
| `listPortals` | `GET /portals` | | `{ items: [Portal] }` | `portals` |
| `savePortal`, new | `POST /portals` | `{ town, subdomain, kind, contact, contactChecked, saysWhoRuns, reviewOn }` | `201`, `{ item: Portal }` | `portals` |
| `savePortal`, existing | `PATCH /portals/:id` | The same | `{ item: Portal }` | `portals` |
| `setPortalStatus` | `PATCH /portals/:id` | `{ status }` | `{ item: Portal }` | `portals` |
| `removePortal` | `DELETE /portals/:id` | | `204` | `portals` |

Only a server can fetch from other websites, so **Run now** answers `unavailable` until `runConnection` exists. Staff type the address to fetch, so the server must refuse addresses inside its own network, limit size and time, and keep the last good copy when a source fails.

### People, settings and the log

In `siteService.js`.

| Function | Address | Send | Answer | Who |
| --- | --- | --- | --- | --- |
| `listUsers` | `GET /users` (Built, see below) | | `{ items: [Person] }` | `users` |
| `invite` | `POST /users` | `{ name, email, role, office, duties, custom }` | `201`, `{ item: Person }` | `users` |
| `setAccess` | `PATCH /users/:id/access` | `{ role, office, duties, custom }` | `{ item: Person }`, perhaps with `pending` | `users` |
| `confirmAccess` | `POST /users/:id/access/confirm` | `{ accept }` | `{ item: Person }` | Super Admin, a second person |
| `setStatus` | `PATCH /users/:id` | `{ status }` | `{ item: Person }` | `users` |
| `removeUser` | `DELETE /users/:id` | | `204` | `users` |
| `getHomepage` | `GET /homepage` | | `{ item: Homepage }` | `content.view` |
| `saveHomepage` | `PUT /homepage` | `{ overview, featured, links }` | `{ item: Homepage }` | `content.publish`, for all offices |
| `getSettings` | `GET /settings` | | `{ item: Settings }` | Any staff |
| `saveSettings` | `PUT /settings` | `{ people, modules, retention }` | `{ item: Settings }` | `settings` |
| `listActivity` | `GET /activity` | | `{ items: [Entry] }`, newest first | `activity` |

The backend already has `GET /api/admin/users`. It answers `{ items, total }` with every account in Clerk: `id`, `full_name`, `username`, `email`, `two_step`, `banned`, `last_active_at` and `created_at`. Only people whose `role` in the backend's `users` table is `admin` get it. **Users and roles** joins it with the access given in the browser, in [people.js](../admin/core/people.js). Clerk's secret key stays on the server.

`cannotManage` and `mustStay` explain in the browser why a button is missing. The server must refuse for the same reasons. The log is written by the server itself: there is no address to add, change or delete an entry. `deleteEverything` only clears the browser, and goes away.

### Home dashboard

In `dashboardService.js`. Each person arranges widgets on Home. The widgets, their permissions, the layout checks and what each widget shows are in [admin/core/dashboard.js](../admin/core/dashboard.js), without any React.

| Function | Address | Send | Answer | Who |
| --- | --- | --- | --- | --- |
| `getDashboard` | `GET /dashboard` | | `{ item: { layout, customized } }` | Any staff, always their own |
| `listWidgets` | `GET /dashboard/widgets` | | `{ items: [Widget] }`, only what this person may use | Any staff |
| `getWidgetData` | `GET /dashboard/widgets/:key?rows=5` | The widget's settings, in the query | `{ item }`, different for each widget | `needs` of the widget |
| `saveDashboard` | `PUT /dashboard` | `{ layout }` | `{ item: { layout, customized } }`, or 400 `invalid`, or 403 `forbidden` | Any staff, always their own |
| `resetDashboard` | `DELETE /dashboard` | | `{ item: { layout, customized } }`, now the default of the role | Any staff, always their own |
| `getRoleDashboard` | `GET /dashboard/roles/:role` | | `{ item: { layout, changed, widgets } }` | `settings` |
| `saveRoleDashboard` | `PUT /dashboard/roles/:role` | `{ layout }` | `{ item: { layout, changed, widgets } }` | `settings` |
| `resetRoleDashboard` | `DELETE /dashboard/roles/:role` | | `{ item: { layout, changed, widgets } }`, the built-in default | `settings` |
| `checkServer` | `GET /api/health` (Live) | | `{ status }` | Anyone |

- **A layout** is a list in reading order: `[{ key, width, hidden, settings }]`. `width` is 4, 6, 8 or 12 twelfths of the row, and only what the widget allows. Changing a widget's settings is part of saving the layout.
- **A layout never gives access.** Check `needs` when a layout is saved, when it is read, and again for every widget's data. Someone who loses a permission loses the widget at once.
- **Refuse, do not repair**: unknown widgets, widths, settings and duplicates answer `invalid`, and nothing is saved.
- **No address takes the id of another person.** The owner always comes from the session.
- **Role defaults** may only hold widgets that everybody with that role can use. Changing one reaches people without their own layout, and never changes a layout somebody made.

Suggested tables:

| Table | Columns |
| --- | --- |
| `dashboard_role_defaults` | `role` (unique), `layout` (JSONB), `updated_by`, `updated_at`. No row means the built-in default. |
| `dashboard_user_preferences` | `user_id` (unique, deleted with the person), `layout` (JSONB), `updated_at`. No row means the default of the role. |

The list of widgets stays in code, because each one needs code to show it. A `dashboard_widgets` table would only be needed to turn widgets off without a release.

What the widgets cannot show yet, because nothing collects it: page views, and which notifications someone has read.

## Data

Ids are text. An empty date is `""` in the browser; in the database, use `NULL`.

### Record

One piece of content. It holds a working copy, `data`, and once published a separate public copy, `live`. Editing changes only `data`, so visitors keep seeing `live` until the change is approved and published.

| Field | Meaning |
| --- | --- |
| `id`, `type` | `type` is `news`, `services`, `offices`, `events`, `documents` or `alerts` |
| `data` | The fields of that type, from [contentTypes.js](../admin/core/contentTypes.js), with `slug`, `i18n` and `seo` |
| `live`, `liveAt` | The public copy and since when, or `null` and `""` |
| `stage` | `draft`, `in_review`, `approved`, `scheduled`, `published` or `archived` |
| `publishAt`, `takeDownAt` | Set times |
| `everPublic` | Once true, deleting it needs two Editors |
| `revision` | Goes up by one with every change. Used to notice conflicts. |
| `versions` | `[{ n, at, by, note, data }]` |
| `comments` | `[{ id, at, by, text, kind, open }]`, where `kind` is `note` or `return` |
| `office`, `ownerId` | Who it belongs to |
| `contributors`, `pastWriters` | Who wrote the draft, and who wrote what is public. They may not approve it. |
| `submittedBy`, `submittedAt`, `approvedBy` | The review |
| `archive` | `{ reason, by, at, replacementUrl }`, or `null` |
| `deleteRequest` | `{ by, name, at }`, or `null` |
| `checkedAt`, `createdAt`, `updatedAt` | Dates |

```text
draft → in_review → approved → published → archived
  ↑         │           └→ scheduled ↗         │
  └─────────┴──── changes asked, edited, restored
```

Alerts skip `approved`: the second person's confirmation puts them live.

### Person

`{ id, name, email, role, office, duties, custom, status, twoStep, lastActiveAt, pending }`

- `role`: `viewer`, `author`, `reviewer`, `editor`, `admin` or `superadmin`
- `office`: one office or town, or `all`
- `duties`: any of `caseworker`, `datamanager`, `portalmanager`
- `custom`: permissions that differ from the role, such as `{ "content.publish": false }`
- `status`: `invited`, `active` or `paused`
- `pending`: access that waits for a second Super Admin, or `null`

Clerk owns the name, email address and two-step sign-in. The backend owns everything else.

### Everything else

| Name | Fields |
| --- | --- |
| Media | `id, title, alt, caption, credit, consent, tags, src, fileName, uploadedAt, uploadedBy, archived`. `consent` is `none-needed`, `given` or `missing`. `src` holds the whole picture today, and will be its address. |
| Report | `id, title, details, category, office, town, status, receivedAt, dueAt, assignee, sentToOffice, replies, notes, contact, duplicateOf`. `status` is `new`, `in_progress`, `answered` or `closed`. |
| Application | `id, service, applicant, office, status, submittedAt, legalDays, missing, notes`. `status` is `received`, `missing_papers`, `in_process`, `ready` or `declined`. |
| Connection | `id, name, url, purpose, enabled, status, lastRunAt, lastGoodAt, records, message`. `status` is `ok`, `waiting`, `attention`, `failed` or `off`. |
| Match | `id, sourceId, text, options, resolved` |
| Portal | `id, town, subdomain, kind, status, contact, contactChecked, saysWhoRuns, reviewOn, requestedAt`. `status` is `requested`, `live` or `paused`. |
| Homepage | `{ overview, featured, links }`. Part of the content, so Editors change it. |
| Settings | `{ people: { role, office, idleDays }, modules, retention }`. `people` is what the invite form starts with, and when an account counts as unused. See `createEmpty` in [db.js](../admin/core/db.js). |
| Entry | `id, at, userId, userName, action, target, detail` |

For a full example of each, see [admin/tests/sampleData.js](../admin/tests/sampleData.js). It is invented, and only for the tests.

## Rules the server must check

The browser checks these to help people. Anyone can go around the browser, so the server must check every one again.

1. Every permission, on every request, from the roles in the database. Never from the request.
2. Required fields, lengths and formats, as `validate` does in `contentTypes.js`.
3. Nobody approves or confirms what they wrote, also after it was unpublished, restored or set back to an older version.
4. People of one office only write for that office.
5. Raising someone to an administrator and giving a sensitive permission need a second Super Admin, and at least two always remain. Deleting published content needs a second Editor.
6. No two items of a type share a `slug`, also not with a public copy.
7. Rich text is cleaned before it is saved. `admin/shared/sanitize.js` only runs in the browser.
8. Administrators and Super Admins never read or change content, pictures or alerts, also not through a custom permission.
9. Contact details never appear in a list, a log or an error.

[admin/tests/workflow.test.js](../admin/tests/workflow.test.js) shows rules 1 to 6 and 8 as small stories. They make good tests for the backend too.

## Screens to change

Most dashboard screens load through `useQuery` and need no change when the API arrives. These read the browser's copy directly with `getDb()`, so they need an address and a loading message first. The files are in `admin/`.

| File | Needs |
| --- | --- |
| `features/shell/useShell.js` | Settings, for the menu |
| `features/dashboard/Dashboard.jsx` | Settings, for the **Create new** menu |
| `features/dashboard/SearchResults.jsx`, `features/shell/Palette.jsx` | `GET /api/admin/search?query=` |
| `features/manage/Analytics.jsx` | Counts, searches with no result, and feedback |
| `features/manage/Settings.jsx` | The published items to feature |
| `features/preview/SitePreview.jsx` | The public addresses |

## Other services

| Service | Used for | Where it connects |
| --- | --- | --- |
| [Clerk](https://clerk.com/docs) | Accounts and sign-in | Website: `src/session.jsx`. Backend: checks the token. A Clerk webhook could tell the backend about changed and deleted accounts. |
| [Open-Meteo](https://open-meteo.com/en/docs) | Weather | Backend only |
| [Vercel](https://vercel.com/docs) | Hosting, and sending `/api` to the backend | `vercel.json`. Cron Jobs could run scheduled publishing. |
| Google Translate | Other languages | Browser only: `src/translate.js` |
| OpenStreetMap | Street maps | Browser only: `src/components/TownMap.jsx` |
| File storage | Pictures and documents | Not chosen yet. The backend should hold its keys. |
| Email | Invitations, and replies to residents | Not chosen yet. No email is sent today. |
