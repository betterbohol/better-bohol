# Better Bohol

<img width="2172" height="724" alt="Better Bohol logo" src="https://github.com/user-attachments/assets/ce454582-6e77-478c-98a4-8633ee5316dd" />

**Technology for a more informed, connected, and empowered Bohol.**

Better Bohol is an independent civic technology project for the Province of Bohol, Philippines. It aims to make public information and services easier to find, support transparency, and give citizens more ways to take part.

[Roadmap](ROADMAP.md) · [Getting started](#getting-started) · [Database](#database) · [Project structure](#project-structure) · [Deployment](#deployment) · [Contributing](#contributing)

> [!NOTE]
> The project is in early development. The Services page still shows sample entries, and there is no admin interface yet.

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
| [Lucide](https://lucide.dev) | Icons |
| [Fontsource](https://fontsource.org) | Fonts: Inter for text, Plus Jakarta Sans for headings |
| [Vite](https://vite.dev) | Development server and build |
| [Express](https://expressjs.com) | Backend API |
| [PostgreSQL](https://www.postgresql.org) | Database |
| [Node.js 24](https://nodejs.org) | JavaScript runtime |
| [Vercel](https://vercel.com) | Hosting |

## Getting started

You need [Node.js 24](https://nodejs.org), npm, and Git.

```bash
git clone https://github.com/betterbohol/better-bohol.git
cd better-bohol
npm install
npm run dev
```

Open <http://localhost:3000>. The site runs without a database, but news is unavailable until you [set one up](#database).

### Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the site for production |
| `npm start` | Run the built site |
| `npm run lint` | Check the code for problems |
| `npm run db:migrate` | Apply pending database migrations |

## Database

1. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

2. Fill in `.env`:

   | Variable | Required | Description |
   | --- | --- | --- |
   | `DATABASE_URL` | For news | PostgreSQL connection string |
   | `DATABASE_SSL_CA` | Some providers | Certificate for providers that use their own certificate authority, such as Supabase. Paste it on one line, with `\n` between its lines. |
   | `PORT` | No | Server port. Defaults to `3000`. |

3. Create the tables:

   ```bash
   npm run db:migrate
   ```

> [!WARNING]
> Never commit `.env`. It holds your database credentials.

### Changing the database

Add a new numbered file to `database/migrations/`, such as `002_events.sql`, then run `npm run db:migrate`. Never edit a migration that has already been applied; add a new one instead.

### Publishing news

Articles are added directly to the `news` table:

```sql
INSERT INTO news (slug, title, summary, body, published_at)
VALUES ('my-first-article', 'My first article', 'A short summary.', 'The full text.', now());
```

An article is public once its `published_at` time has passed. Leave it empty to keep a draft, or set a future time to schedule it.

## Project structure

```text
├── api/index.js          API entry point on Vercel
├── database/migrations/  Database changes, applied in order
├── server/
│   ├── app.js            Express app and API routes
│   ├── database.js       Database connection
│   ├── migrate.js        Migration runner
│   ├── newsRoutes.js     News API
│   └── weatherRoutes.js  Weather for the header, from Open-Meteo
├── src/
│   ├── components/       Shared interface components
│   ├── data/errors.js    Error page messages
│   ├── data/services.js  Entries on the Services page
│   ├── pages/            One component per page
│   ├── App.jsx           Page routes
│   ├── index.css         Global styles
│   └── site.js           Site name, contact details, menu, and footer links
└── server.js             Local and production server
```

### Adding a page

1. Create the component in `src/pages/`.
2. Add its route in `src/App.jsx`.
3. Add its address to `rewrites` in `vercel.json`. Without this, the page answers with a 404 error when opened directly.
4. To show it in the main menu, add it to `menu` in `src/site.js`.

### Error pages

Messages for 400, 401, 403, 404, 408, 410, 429, 500, 502, 503, 504 and lost connections are in `src/data/errors.js`. Show one with `<ErrorPage code={503} />`. A page that crashes shows the 500 message.

The API answers with:

| Code | Meaning |
| --- | --- |
| 400 | The address is not valid |
| 404 | The item or API address does not exist |
| 500 | Unexpected problem in the server |
| 502 | The weather service failed |
| 503 | The database is not set up or cannot be reached |
| 504 | The weather service took too long |

## Deployment

The repository is already configured for [Vercel](https://vercel.com):

1. Import the repository into your Vercel account.
2. Set `DATABASE_URL`, using your provider's pooled connection string if it has one, and `DATABASE_SSL_CA` if needed.
3. Apply the migrations to the production database with `npm run db:migrate`. Vercel does not run them for you.
4. Deploy.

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
3. Check that `npm run lint` and `npm run build` pass.
4. Open a pull request that explains what changed and why.

## Principles

- Technology is a tool. Our data is ours.
- Transparency in service of accountability.
- Growth by proliferation, not scale.

## Support

Better Bohol is independently developed. You can support its development and running costs through [GitHub Sponsors](https://github.com/sponsors/renjiexpongcol).

## License

- **Code:** [MIT License](LICENSE).
- **Original content, publications and creative works:** [CC BY-NC-ND 4.0](LICENSE-CONTENT), unless stated otherwise.
