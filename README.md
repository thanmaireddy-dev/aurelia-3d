# AURELIA

> Beauty, captured in form.

A 3D-first showcase for a fictional contemporary jewellery house, built for the Olentra Software Engineer Intern assessment. The brand, products and story are fictional.

**Live site:** https://aurelia-3d-wf94.vercel.app

**Live API:** https://aurelia-api-seven.vercel.app/health

| Reverie Ring | Nocturne Pendant | Celeste Ring | Seraphine Earrings |
| --- | --- | --- | --- |
| ![Reverie Ring](frontend/public/renders/reverie-ring.webp) | ![Nocturne Pendant](frontend/public/renders/nocturne-pendant.webp) | ![Celeste Ring](frontend/public/renders/celeste-ring.webp) | ![Seraphine Earrings](frontend/public/renders/seraphine-earrings.webp) |

Every image is rendered from the same models and shaders visitors turn in the browser.

## Main features

- Seven pieces in four categories, each with its own distinct 3D model
- Interactive viewer: rotate, zoom towards the stone, reset, auto-rotate, fullscreen, touch and keyboard control
- Real customisation: three golds, and up to four gemstones where a piece has a main stone
- Live 3D hero, category filters with shareable addresses, and images that stand in when 3D is unavailable
- Contact form that sends real email through Bun, Elysia and authenticated SMTP
- Responsive, keyboard accessible, and respectful of reduced-motion settings

## Technology

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend:** Bun 1.4, Elysia 1.4, TypeScript
- **3D:** Three.js, React Three Fiber, Drei, glTF Transform and Meshopt
- **Email:** Nodemailer over authenticated SMTP

## Architecture

```text
Browser ── HTTPS ──> Next.js frontend        (Vercel project 1, root: frontend/)
   │
   └── fetch, CORS allow-list ──> Bun + Elysia API   (Vercel project 2, root: backend/)
                                        │
                                        └── SMTP over TLS, port 465
```

- **Two independent apps.** Each has its own dependencies, lockfile and deployment. SMTP credentials exist only in the backend.
- **Why Vercel for the API.** Contact email must use real SMTP. Railway limits SMTP to its Pro plan and above, and Render's free web services block ports 25, 465 and 587. Vercel allows 465 and 587 and runs Elysia on the Bun runtime (currently in beta).
- **App factory.** `create-app.ts` builds the app without opening a port. `index.ts` exports it for Vercel, `dev.ts` listens locally, and tests call it in memory.
- **Professional models, licensed for reuse.** Pieces are adapted from CC BY 4.0 models. [ASSETS.md](ASSETS.md) records creators, licences and changes, and `/credits` shows attribution.
- **Model pipeline.** `bun run models` sorts every triangle into metal, main stone, small stone or pearl by material, shell and texture colour. Metal is simplified and given back its original normals, so polish stays smooth. The seven models went from 66.6 MB to 5.5 MB.
- **Ray traced stones.** A cut gem is convex, so the shader traces rays against its facet planes directly, with Fresnel reflection, Beer-Lambert absorption and dispersion. No ray tracing library is needed. Colours share one path inside the stone and separate only as they leave, which avoids tracing every ray three times.
- **Cheap sparkle.** Small stones use a lighter shader that invents facets instead of tracing them.
- **Generated studio light.** The environment map is a jeweller's light tent painted in code, so no HDRI is downloaded.
- **A photo studio in development.** `/studio` renders every catalogue image from the live models. Its `.dev.tsx` files are excluded from production builds.
- **3D never blocks the page.** Images show first, Three.js loads afterwards, only the open piece's model is downloaded, and rendering pauses off screen.
- **Strict CORS.** Origins are compared exactly (scheme, host and port). Invalid configuration stops startup.

## Folder structure

```text
backend/
  src/
    config/env.ts       validated configuration
    plugins/cors.ts     origin allow-list
    routes/             GET /health, POST /api/contact
    schemas/contact.ts  validation and cleaning
    services/           SMTP mailer and email template
    utils/              rate limiter, duplicate guard, body reader
    create-app.ts       app factory
    index.ts            Vercel entrypoint (default export, no listen)
    dev.ts              local server
  tests/
frontend/
  app/                  routes, layout, global styles
  components/
    contact/            contact form
    layout/             header, mobile menu, footer
    products/           cards, grid, category filter, piece navigation
    sections/           page sections
    ui/                 shared interface elements
    viewer/             3D viewer, shaders, studio light, photo studio
  data/                 products, credits, shot list, site content
  hooks/                device capabilities and preferences
  lib/api.ts            typed API client
  lib/geometry/         gemstone facet geometry
  public/               optimised models and renders
  scripts/              model pipeline and recipes
  tests/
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
| backend | `SMTP_HOST`, `SMTP_PORT` | SMTP server |
| backend | `SMTP_USER`, `SMTP_PASS` | SMTP login; `SMTP_PASS` is an app password |
| backend | `CONTACT_RECEIVER` | Inbox for enquiries |

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Service name and endpoints |
| GET | `/health` | Service status and runtime |
| POST | `/api/contact` | Validates an enquiry and sends it by email |

`POST /api/contact` answers `200` only after the SMTP server accepts the message.

| Status | Meaning |
| --- | --- |
| 400 | Malformed request, filled honeypot, or sent implausibly fast |
| 403 / 415 / 413 | Origin not allowed / not JSON / over 24 KB |
| 422 | Field errors, returned per field |
| 429 | Rate limited, with `Retry-After` |
| 502 / 503 | SMTP delivery failed / SMTP not configured |

### How an enquiry travels

1. The browser validates the fields and attaches an id tied to their content.
2. Elysia checks origin, content type and size before parsing, then validates and cleans the fields.
3. The honeypot, timing check and rate limits run: 5 per visitor and 60 overall per 10 minutes.
4. Repeats of the same id share one delivery, so double clicks and retries cannot send two emails.
5. Nodemailer logs in over TLS and sends from our mailbox, with the visitor as `Reply-To`.
6. Failures are logged as a code only, never with visitor data or credentials.

**Known limit:** rate limits and repeat detection live in memory, so each serverless instance counts separately. An exact global quota would need a shared store such as Redis.

## SMTP configuration with Gmail

1. Turn on [2-Step Verification](https://myaccount.google.com/signinoptions/two-step-verification) for the sending account.
2. Open [App passwords](https://myaccount.google.com/apppasswords), name it `AURELIA` and create it.
3. In `backend/.env`, set `SMTP_USER` to that Gmail address, `SMTP_PASS` to the 16-character app password, and `CONTACT_RECEIVER` to the inbox that should receive enquiries.
4. Restart the backend. If a value is missing or still a placeholder, it stops and names the variable.

App passwords are unavailable on some work, school and Advanced Protection accounts.

## Testing the contact form

`npm run check` runs the automated tests, including real SMTP conversations with a local server (wrong password, rejected recipient, timeout, untrusted certificate). To test real delivery, run both apps, submit the form at http://localhost:3100/#contact and check the receiving inbox. If it fails, the backend logs a code: `EAUTH` means the login was refused, `ETIMEDOUT` or `ECONNECTION` means the server could not be reached.

## Adding a piece

1. Put the GLB in `asset-sources/` (git-ignored) after checking its licence allows adaptation and redistribution.
2. Add a recipe to `frontend/scripts/model-recipes.mjs`, then run `bun run models <name>` in `frontend/`.
3. Add the product to `frontend/data/products.ts`, its credit to `frontend/data/credits.ts` and a row to `ASSETS.md`.
4. Run the site, open http://localhost:3100/studio?only=<product-id> to render its image.
5. Run `npm run check`. Tests fail if the model, image or credit is missing, if the file is too heavy, or if a gemstone choice would have nothing to change.

## Deployment

Two Vercel projects from this one repository.

**Backend first**

1. Import the repository and set **Root Directory** to `backend`. The Bun runtime is set in `backend/vercel.json`.
2. Add `FRONTEND_URL` (temporarily `http://localhost:3100`), `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `CONTACT_RECEIVER`. Vercel manages `PORT`.
3. Deploy, then open `/health`. It should report `"runtime":"bun"`.

**Frontend second**

4. Import the same repository again and set **Root Directory** to `frontend`.
5. Add `NEXT_PUBLIC_API_URL` with the backend address, without a trailing slash. Deploy.

**Connect them**

6. In the backend project, change `FRONTEND_URL` to the frontend's production address and redeploy. Environment changes only apply to new deployments.
7. Send an enquiry on the live site and check the inbox.

Preview deployments have different addresses, so the API rejects them by design.
