# Admin design guide

How to design screens for the Better Bohol admin at `/admin`: layout, color, type and components.

These are defaults, not fixed rules. Override one when a screen needs it, and say why in the pull request. If the same override keeps coming back, change this guide. The one part to keep is [Accessibility](#accessibility).

Shared styles are in `admin/admin.css` and shared components in `admin/shared/`. Sizes below assume 1rem is 16px.

## Principles

- Design for staff who are not technical. Use plain words and say what happens next.
- Start with the task. Put what needs doing first and numbers after it.
- Use one main action per screen. It is the only blue button.
- Reuse a shared component before making a new one.
- Keep all data and wording honest. Mark samples as samples.

## Page layout

| Part | Default |
| --- | --- |
| Sidebar | 240px wide, or 64px with icons only. Grouped links with no counts: the dashboard shows what is waiting |
| Top bar | 60px high and always visible. Search and account menu |
| Content | Up to 1440px wide, with 24px of space around it |
| Two columns | Main content, then a 320px side column for status and details |

Every screen starts with a page header: a title, one sentence, and the main action on the right.

### Screen sizes

| Width | What changes |
| --- | --- |
| 1200px and below | The side column moves under the main content |
| 960px and below | The sidebar opens from a menu button. Editor actions stay at the bottom of the screen |
| 768px and below | Table rows become stacked blocks, with a label beside each value |

Check new screens at 320, 390, 768, 1024 and 1440px. The page must never scroll sideways.

## Color

Change shared colors in `src/index.css`. They also change the public site.

| Variable | Color | Use |
| --- | --- | --- |
| `--brand` | `#003399` | Main button, links, current page |
| `--brand-dark` | `#0b2a66` | Menu and button text |
| `--accent` | `#ffc600` | Logo and small highlights. Never text on white |
| `--text` | `#1a2233` | Main text |
| `--muted` | `#535d73` | Help text, dates, column names |
| `--line` | `#d7ddea` | Borders and dividers |
| `--surface` | `#f3f6fc` | Page background, table headers, hover |

### Status colors

| Status | Text | Background | Examples |
| --- | --- | --- | --- |
| Good | `#1b6e3c` | `#e6f4ea` | Published, Working |
| Waiting | `#6b4100` | `#fff1cc` | In review, Needs a person |
| Problem | `#99200f` | `#fdecea` | Late, Failed |
| Info | `#003399` | `#e6ecfa` | Approved, Invited |
| Neutral | `#3d465c` | `#eceff5` | Draft, Archived, Off |

Always write the status in words. Color alone is not enough.

## Type

Plus Jakarta Sans for headings, Inter for everything else.

| Text | Size |
| --- | --- |
| Page title | 28px |
| Editor title | 22px |
| Card title | 19px |
| Body, buttons and fields | 16px |
| Help text, labels and column names | 14px |

Use sentence case. Avoid all capitals and small labels above headings.

## Spacing and shape

| Item | Default |
| --- | --- |
| Space inside and between cards | 20px |
| Space between buttons | 8px |
| Buttons and fields | At least 42px high |
| Corners: labels, fields, buttons, cards, dialogs | 5, 6, 8, 12 and 16px |

Separate things with space or a thin line. Do not put a card inside a card. Keep shadows for things that float, such as menus, dialogs and messages.

## Components

| Need | Use | Notes |
| --- | --- | --- |
| Page title and main action | `PageHeader` | One per screen |
| Table with search, tabs, filters, sorting and pages | `DataList` | Becomes stacked rows on phones |
| Any form field | `Field` | Label, help, error and required mark are built in |
| Long text with formatting | `RichText` | One editor for every content type |
| Extra actions | `Menu` | Opens from the ⋯ button |
| Status or label | `Status`, `Badge` | Use the status colors above |
| Confirmation or short form | `ask()` | For anything risky, or up to about seven fields |
| Result of an action | `toast()` | Say what happened |
| Public view of an item | `Preview` | Used by the editor and the review screen |

Icons come from `lucide-react`: 18px in buttons and menus, 14px in table rows.

## Screen patterns

### Lists

1. Page header
2. Status tabs with counts
3. Search and filters
4. Table
5. Pages

Each row shows its title, a smaller second line, and its status. Give a row one visible button, such as **Edit**. Put the rest in the ⋯ menu, in this order: views, workflow, then delete.

### Editor

- The header stays visible and shows the title, status, version and save state.
- The form is on the left. Status and details are on the right.
- Preview opens beside the form and follows the typing.
- Warn before leaving with unsaved changes. Never lose what someone typed.
- Show errors at the top and beside each field, and move focus to the first one.

### Home

1. Your tasks, latest first
2. Drafts to continue
3. A row of totals, each linking to its list
4. Recent activity

### Risky actions

- Ask before deleting, unpublishing or sending an alert, and say what will happen.
- Name the action on the button, such as **Delete draft**, not **OK**.
- Offer archiving before permanent deletion.

### States

Every screen needs all of these: loading, empty, no search results, error, no access, and success. An empty screen says what to do next.

## Wording

- Short sentences and common words: **Send for review**, not **Submit to workflow**.
- Use the same word for the same thing on every screen.
- An error says what is wrong and how to fix it.
- Write dates like Dec 28, 2026.

## Accessibility

Keep these even when you override the rest.

- Everything works with a keyboard, and focus is always visible.
- Text has a contrast of at least 4.5 to 1.
- Every field has a visible label, and every icon button has a name.
- Escape closes menus and dialogs, and focus returns to the button that opened them.
- Messages are announced to screen readers.
- Text can be enlarged to 200% without anything being cut off.
- Motion respects the reduced motion setting.
