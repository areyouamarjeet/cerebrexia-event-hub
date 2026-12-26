<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Site structure
- External backend migration is pending: preserve the current Lovable Cloud connection until the destination's schema, records, auth, private storage and server credentials are restored and verified together — changing only public connection values would break owner-scoped and privileged operations.
- Homepage sections live in src/components/site/Home.tsx; copy and image URLs in src/components/site/content.ts — keeps text edits in one place.
- Uploaded brand artwork and copied legacy photos use CDN asset pointers; legacy-images resolves catalogue filenames and saved public image addresses without altering stored settings — preserves the original images without relying on the previous website.
- The opening logo transition waits for the new emblem image before animating and removes itself after completion — prevents a blank reveal on slow connections.
- Registration: Google sign-in (Lovable broker) + public.profiles (college, location, mobile) edited in src/components/site/RegisterPanel.tsx — one place owns sign-up and details.
- Each section is its own page (src/routes/<page>.tsx wrapping a Home.tsx section in SiteLayout); the homepage shows opening content and access/gallery previews; full sections retain separate pages.

- Shared account state lives in AccountContext; public account pages show sign-in inline and private reads are owner-scoped through RLS.
- Festival user IDs are assigned by the profile trigger; BR IDs are issued idempotently by the profile-validated database function, never by the browser. Payment state cannot be changed by users.
- Razorpay checkout and confirmation live in src/lib/razorpay.server.ts and its *.functions.ts wrappers; the browser sends only quantity, promo code and order ID. The server computes paise from stored pricing, reads Razorpay's stored order as payment proof, and only a conditional pending-to-paid update activates group passes. The public webhook never trusts its payload and returns no private data.
- Site-wide background is VideoBackground (slowed looping video, fixed z-0) rendered in SiteLayout; content sits at z-[1] — one place for the backdrop on every page.
- Registrations are mirrored to Firebase Firestore (registrations/<auth uid>) by syncRegistrationToFirebase after profile save and BR request; Lovable Cloud stays the source of truth and sync failures never block the user.
- Event forms use the source catalogue as initial defaults and persisted festival_configuration thereafter; the root loader shares public settings, and checkout re-reads them server-side so event, accommodation and BR fees never rely on browser totals.
- Event fee exemptions use shared catalogue-based eligibility; the server reads the buyer's stored paid BR orders or paid registration credential rather than trusting browser eligibility.
- College ID uploads use a private owner-scoped bucket with size, type and file-header checks before payment; never expose ID proofs through public URLs.
- Accommodation payment requires an active paid BR and valid selected dates; paid accommodation bookings record payment, not guaranteed room allocation.
- The unlisted /admin page uses a two-hour encrypted HTTP-only password session; every private read/write verifies that session before privileged access, and password attempts are durably throttled so hiding navigation is not the security boundary.
- Promo codes are stored in registration_promo_codes with percentage or rupee discounts; preview and checkout validate active codes and cap discounts to a ₹1 BR minimum to keep Razorpay orders positive.
- Sponsors live in public.sponsors (public reads of active rows only); the admin Sponsors tab writes through admin-session-checked server functions in src/lib/sponsors.functions.ts — sponsors change without code edits.
- Gallery uses the supplied Cerebrum atlas geometry and shaders through a typed, lazy client-only Three.js viewport; BrainGallery owns recall and stationary oval photo previews around it, shared by homepage and /gallery. Imported atlas modules retain JavaScript with typed adapter declarations to preserve the supplied implementation without changing application routing.
- BR QR credentials are signed server-side with a label-derived admin session key and issued only for owner-scoped active passes with paid orders; gate scans require the existing admin session and an atomic unique nightly check-in, so client data never grants entry.
- The gate route uses a non-nested admin path to keep its scanner separate from the admin console while sharing the unchanged password session.
