# AURELIA

> Beauty, captured in form.

A 3D-first showcase for a fictional contemporary jewellery house, built for the Olentra Software Engineer Intern assessment. The brand, products and story are fictional.

**Status:** Phases 0 to 2 complete. The interactive 3D viewer, product pages and contact email are not implemented yet; the contact form is laid out but disabled.

| Phase | Scope | State |
| --- | --- | --- |
| 0 | Reconnaissance and architecture | Done |
| 1 | Next.js and Bun + Elysia foundation | Done |
| 2 | Design system and page sections | Done |
| 3 | 3D models and viewer | Next |
| 4 | Catalogue and product pages | Pending |
| 5 | Contact endpoint and SMTP email | Pending |
| 6 | Integration and QA | Pending |
| 7 | Deployment | Pending |
| 8 | Final documentation and submission | Pending |

## Technology

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend:** Bun 1.4, Elysia 1.4, TypeScript
- **Planned:** Three.js, React Three Fiber and Drei (Phase 3); Nodemailer (Phase 5)

## Architecture

```text
Browser ── HTTPS ──> Next.js frontend        (Vercel project 1, root: frontend/)
   │
   └── fetch, CORS allow-list ──> Bun + Elysia API   (Vercel project 2, root: backend/)
                                        │
                                        └── SMTP over TLS, port 465 (Phase 5)
```

- **Two independent apps.** Each has its own dependencies, lockfile and deployment. SMTP credentials exist only in the backend.
- **Why Vercel for the API.** Contact email must use real SMTP. Railway limits SMTP to its Pro plan and above, and Render's free web services block ports 25, 465 and 587. Vercel allows 465 and 587 and runs Elysia on the Bun runtime (currently in beta).
- **App factory.** `create-app.ts` builds the app without opening a port. `index.ts` exports it for Vercel, `dev.ts` listens locally, and tests call it in memory.
- **Drawings from real geometry.** Stones are generated as 57-facet brilliant cuts (`lib/geometry/brilliant.ts`), then projected, back-face culled and shaded into SVG on the server. They ship no JavaScript, and the same facets will build the 3D stones.
- **Server components by default.** In Phase 2 the only client component is the mobile menu, built on the native `<dialog>` element.
- **Strict CORS.** Origins are compared exactly (scheme, host and port). Invalid configuration stops startup.

## Folder structure

```text
backend/
  src/
    config/env.ts       validated configuration
    plugins/cors.ts     origin allow-list
    routes/health.ts    GET /health
    create-app.ts       app factory
    index.ts            Vercel entrypoint (default export, no listen)
    dev.ts              local server
  tests/
frontend/
  app/                  routes, layout, global styles
  components/
    drawings/           original SVG jewellery illustrations
    layout/             header, mobile menu, footer
    products/           product card
    sections/           page sections
    ui/                 shared interface elements
  data/                 product catalogue and site content
  lib/api.ts            typed API client
  lib/geometry/         gemstone facet geometry
  types/
package.json            root tooling: pins Bun, runs both apps
```

## Local setup

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/thanmaireddy-dev/aurelia-3d.git
cd aurelia-3d
npm install        # installs a pinned, project-local Bun
npm run setup      # installs both apps with Bun
```

To install Bun globally instead, see [bun.sh/docs/installation](https://bun.sh/docs/installation).

Create the environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Run the apps together or separately:

```bash
npm run dev            # both
npm run dev:backend    # API only:  http://localhost:3001/health
npm run dev:frontend   # site only: http://localhost:3100
```

Check everything (typecheck, tests, lint and production build):

```bash
npm run check
```

## Environment variables

Real `.env` files are git-ignored. Only `.env.example` templates are committed.

| App | Variable | Purpose |
| --- | --- | --- |
| frontend | `NEXT_PUBLIC_API_URL` | Public API base URL. Visible to browsers, so never a secret. |
| backend | `PORT` | Local port (default 3001) |
| backend | `FRONTEND_URL` | Allowed browser origins, comma-separated |
| backend | `SMTP_HOST`, `SMTP_PORT` | SMTP server (used from Phase 5) |
| backend | `SMTP_USER`, `SMTP_PASS` | SMTP login; `SMTP_PASS` is an app password (used from Phase 5) |
| backend | `CONTACT_RECEIVER` | Inbox for enquiries (used from Phase 5) |

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Service status and runtime |

Deployment, Gmail app password steps, contact testing, screenshots and the live URL will be added in their phases.
