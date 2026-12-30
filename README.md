# Better Bohol

<img width="2172" height="724" alt="Better Bohol logo" src="https://github.com/user-attachments/assets/ce454582-6e77-478c-98a4-8633ee5316dd" />

**Technology for a more informed, connected, and empowered Bohol.**

Better Bohol is an independent civic technology project for the Province of Bohol, Philippines. It aims to make public information and services easier to find, support transparency, and give citizens more ways to take part.

[Roadmap](ROADMAP.md) · [Getting started](#getting-started) · [Backend](#backend) · [Sign-in](#sign-in) · [Project structure](#project-structure) · [Deployment](#deployment) · [Contributing](#contributing)

> [!NOTE]
> The project is in early development. The Services page covers selected Provincial Capitol services.

## Goals

- **Accessible public information:** make government information easy to find and understand.
- **Digital government services:** improve access to public services through practical tools.
- **Transparency and accountability:** help citizens see how public institutions work.
- **Citizen participation:** create ways for communities to engage and contribute.
- **Open and sustainable technology:** build digital infrastructure that others can maintain and reuse.

## Roadmap

Better Bohol is planned in phases over an indicative 18-month horizon: research and preparation, a technical foundation, a public portal, digital services, transparency and open data, tourism and AI, and finally a municipal pilot and public launch.

See [ROADMAP.md](ROADMAP.md) for the full rationale, vision, mission, objectives, phase-by-phase plan, MVP scope, and key performance indicators.

## Tech stack

| Technology | Purpose |
| --- | --- |
| [React](https://react.dev) and [React Router](https://reactrouter.com) | User interface and page routing |
| [Clerk](https://clerk.com) | Sign-in: accounts and sessions |
| [Zustand](https://zustand.docs.pmnd.rs) | State shared between components |
| [Lucide](https://lucide.dev) | Icons |
| [Fontsource](https://fontsource.org) | Font: Inter |
| [Vite](https://vite.dev) | Development server and build |
| [Node.js 24](https://nodejs.org) | JavaScript runtime |
| [Vercel](https://vercel.com) | Hosting |

The API is a separate project. See [Backend](#backend).

## Getting started

You need [Node.js 24](https://nodejs.org), npm, and Git.

```bash
git clone https://github.com/betterbohol/better-bohol.git
cd better-bohol
npm install
cp .env.example .env
npm run dev
```

Open <http://localhost:3000>. Sign-in stays off until you paste your Clerk publishable key into `.env` (`VITE_CLERK_PUBLISHABLE_KEY`, see [Sign-in](#sign-in)). With the API not running, the site still opens, but the weather is unavailable until you [run the backend](#backend). News is not connected yet, see [Backend](#backend).

### Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the site for production |
| `npm run preview` | Run the built site on your computer |
| `npm run lint` | Check the code for problems |
| `npm test` | Test the dashboard's workflow and permission rules, and the issue and pull request scripts |

## Backend

This repository is the website. The API and database are in [better-bohol-backend](https://github.com/betterbohol/better-bohol-backend).

The weather already comes from the backend. News does not yet: the pages are ready, but the backend has no address for them. The [API guide](docs/api.md) shows what is connected.

The site always asks for data at `/api` on its own address, and that request is passed on to the backend:

| Where | Passed on to | Set in |
| --- | --- | --- |
| Your computer | `http://localhost:4000` | `API_URL` in `.env`, if you need another address |
| Vercel | `https://api.betterbohol.org` | `rewrites` in `vercel.json` |

To run both, start the backend with `npm run dev` in its folder, then start the site here in a second terminal. Both must use the keys of the same Clerk application — see [Sign-in](#sign-in) and the [backend README](https://github.com/betterbohol/better-bohol-backend#sign-in-clerk).

## Sign-in

[Clerk](https://clerk.com) handles accounts and passwords; this repository only shows its components. The public site looks the same whether or not someone is signed in: the header always shows **Login**, which takes signed-in people straight to the dashboard. The account menu, with **Manage account** and **Sign out**, is only in the dashboard; `/auth/v1/login` renders the sign-in page, and `/login` redirects there. After signing in, people go to `/admin`, or to the page on this site given in `sysparm_url`, as in `/auth/v1/login?sysparm_url=/admin/news`. Signed-in requests to the API carry the Clerk session as a bearer token, which the backend verifies.

The site needs the publishable key for sign-in. Without it, everything else still works. Set it in `.env`:

| Variable | Description |
| --- | --- |
| `VITE_CLERK_PUBLISHABLE_KEY` | Identifies the Clerk application. Safe to expose. |

Get it from the [Clerk Dashboard](https://dashboard.clerk.com/~/api-keys), or create a development application with `npx -y clerk@latest init`. Vite reads `.env` when the dev server starts and bakes the key into the build, so set it before building.

## Project structure

```text
├── admin/                Staff dashboard, with its own README
├── docs/                 Guides: the API, subdomains and the design system
├── public/               Icons and robots.txt (rules for search engines)
├── src/
│   ├── components/       Shared interface components
│   ├── data/bohol.js     Bohol menu, facts, hotlines and holidays (update holidays every year)
│   ├── data/province.js  Census, land area and income figures on the About and town pages
│   ├── data/townProfiles.json    Older censuses, households, ages, barangays and neighbors of each town
│   ├── data/townBoundaries.json  Town borders on the maps (geoBoundaries, CC BY 3.0 IGO)
│   ├── data/errors.js    Error page messages
│   ├── data/services.js  Entries in the Services menu and page
│   ├── data/travel.js    Entries in the Travel menu and page
│   ├── data/transparency.js  Entries in the Transparency menu and page
│   ├── pages/            One component per page
│   ├── App.jsx           Page routes
│   ├── accessibility.js  Choices in the accessibility menu, in a Zustand store
│   ├── addressFilter.js  Keeps search words and filters in the address
│   ├── translate.js      Languages and Google Translate
│   ├── index.css         Global styles
│   ├── returnTo.js       Where people go after signing in
│   ├── session.jsx       Clerk sign-in, and what the site does without a key
│   ├── site.js           Site name, contact details, menu, and footer links
│   └── useApi.js         Loads data from the API, carrying the Clerk session when signed in
├── vercel.json           Page addresses and the address of the API
└── vite.config.js        Development server and build
```

### Adding a page

1. Create the component in `src/pages/`.
2. Add its route in `src/App.jsx`.
3. Add its address to `rewrites` in `vercel.json`. Without this, the page answers with a 404 error when opened directly.
4. To show it in the main menu, add it to `menu` in `src/site.js`. Pages in the menu are also added to the sitemap.
5. If it is not in the menu, add it to `sitemap` in `src/site.js`. The Sitemap page is made from that list. Leave out login, admin and other account pages.

### Error pages

Messages for 400, 401, 403, 404, 408, 410, 429, 500, 502, 503, 504 and lost connections are in `src/data/errors.js`. Show one with `<ErrorPage code={503} />`. A page that crashes shows the 500 message.

The codes the API can answer with are listed in the [backend README](https://github.com/betterbohol/better-bohol-backend#api).

### Working with the API

Start with the [API guide](docs/api.md). It explains in plain words how the website and the backend work together. The [API reference](docs/api-reference.md) lists every address, field and error.

## Deployment

The repository is already configured for [Vercel](https://vercel.com):

1. Deploy the [backend](https://github.com/betterbohol/better-bohol-backend#deployment) first, as its own Vercel project at `api.betterbohol.org`.
2. Import this repository into your Vercel account.
3. In the Vercel project, set `VITE_CLERK_PUBLISHABLE_KEY` for Production and Preview, from the production Clerk instance. The key is baked in at build time, so set it before deploying, and redeploy after changing it.
4. Deploy.

The footer shows the commit the site was built from, using Vercel's `VERCEL_GIT_COMMIT_SHA`. If it shows `dev` on the live site, turn on "Automatically expose System Environment Variables" in the Vercel project's settings.

To use another address for the API, change it in `vercel.json`.

### Subdomains

To connect an address such as `getafe.betterbohol.org`, follow the [subdomain setup guide](docs/subdomains.md).

## Security

To report a security problem, follow the [security policy](SECURITY.md). Please do not open a public issue.

Before adding any admin or data-management features, make sure to:

- Require secure sign-in and limit admin actions to authorized users.
- Validate all incoming data.
- Review API access and database permissions.
- Set up data protection, backups, and recovery.
- State clearly who operates the platform.

## Contributing

Developers, designers, researchers, civic organizations, and anyone who cares about Bohol are welcome. To report a bug or suggest a feature, [open an issue](https://github.com/betterbohol/better-bohol/issues/new/choose).

To contribute code:

1. Create a branch for your change and keep it focused.
2. Follow the existing structure and reuse shared components.
3. Check that `npm run lint`, `npm test` and `npm run build` pass.
4. Open a pull request that explains what changed and why.

### What happens by itself

- **Take an issue:** comment `/assign` on it. Comment `/unassign` to give it back. You can hold 3 at a time.
- **Pull requests** get labels for their area, size and type, and a reviewer. A title that starts with `fix:`, `feat:` or `docs:` sets the type.
- **The status label** shows who is next: `needs review`, `changes requested` or `approved`. After you push the changes a reviewer asked for, they are asked again.
- **New issues** get `needs triage` until someone adds a priority.
- **Drafts** wait: nobody is asked until you mark them ready.

Change the reviewers, areas and limits in [.github/triage.json](.github/triage.json).

## Principles

- Technology is a tool. Our data is ours.
- Transparency in service of accountability.
- Growth by proliferation, not scale.

## Support

Better Bohol is independently developed. You can support its development and running costs through [GitHub Sponsors](https://github.com/sponsors/renjiexpongcol).

## License

- **Code:** [MIT License](LICENSE).
- **Original content, publications and creative works:** [CC BY-NC-ND 4.0](LICENSE-CONTENT), unless stated otherwise.
