# Deploying Cerebrexia '27 to Heroku

Lovable has no Heroku integration. There is no Heroku entry in the connector catalogue, and the
**Publish** button only deploys to Lovable's own hosting. Heroku is a host the build does not detect
automatically, so you deploy from your own copy of the code.

This project is a TanStack Start app, so the host must run server code (server-side rendering,
server functions, API routes). A host that only serves static files will not run the site.

## 1. Get the code out of Lovable

Either:

- **Git sync** — `+` beside the chat box → **Project → GitHub** (or the project name top-left →
  **Settings → Git**). Then clone the repository Heroku creates.
- **Download codebase** — **More → Developer → Git → Download codebase** (paid plans).

The export contains source and migration files. It does **not** contain database rows, uploaded
storage files, sign-in provider settings, or secrets — those need to be moved separately.

## 2. Create the Heroku app

```bash
heroku create your-app-name
heroku buildpacks:set heroku/nodejs
```

## 3. Tell the build to target a Node server

The build normally targets Cloudflare. Naming the Node preset switches it to a standalone Node
server that the `Procfile` in this repository starts.

```bash
heroku config:set NITRO_PRESET=node-server
```

Inside Lovable's own build environment this variable is ignored on purpose, so the preview keeps
building for Cloudflare.

## 4. Set the environment variables

Browser values (baked into the build output):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Server values (read at runtime):

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `ADMIN_SESSION_SECRET` — signs the admin session and the BR pass QR tokens
- `ADMIN_PASSWORD`
- `FIREBASE_SERVICE_ACCOUNT` — the full Firestore service-account JSON, for registration sync
- `RAZORPAY_CONNECTION_KEY`, `RAZORPAY_CONNECTION_KEY_ID` — payment credentials
- `SUPABASE_SERVICE_ROLE_KEY` — needed by the admin paths that bypass row-level security

```bash
heroku config:set VITE_SUPABASE_URL=... VITE_SUPABASE_PUBLISHABLE_KEY=...
heroku config:set SUPABASE_URL=... SUPABASE_PUBLISHABLE_KEY=...
```

`SUPABASE_SERVICE_ROLE_KEY` is not available on Lovable Cloud, so a Heroku deployment needs the
service-role key from whatever Supabase project the app points at, or those admin paths have to be
re-pointed first.

## 5. Build and release

```bash
git push heroku main
```

The Node buildpack runs `npm install` then `npm run build`; the `Procfile` starts the result with
`node .output/server/index.mjs`. Heroku sets `PORT` automatically, and the server reads it.

## 6. Verify before switching traffic

- Open a server-rendered page, then refresh a nested route such as `/pronites`. A `404` means the
  host is not running the server part.
- Trigger a server function, not just the browser interface: sign in and load the dashboard.
- Point the Razorpay webhook at the new domain and confirm a payment still activates a pass.
- Update the auth redirect URLs to the Heroku domain.

## Notes

- Pin the runtime by adding `"engines": { "node": "22.x" }` to `package.json`.
- The database can stay on Lovable Cloud; the Heroku app talks to it over the same URLs.
- Lovable's Publish button keeps deploying to Lovable hosting regardless of anything in this file.
