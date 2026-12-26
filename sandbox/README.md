# Inspectable portfolio — isolated local exhibit

This is a private-review implementation, not a deployment. The catalogue continues to use the existing read-only Supabase client and its public records. No SQL migrations, permissions, real church data, API tokens or Vercel rewrites were changed.

## Run in the existing checkout

- Requires Node.js 22.13+ (the project's GitHub CI uses Node 22).
- Keep the existing `.env.local` for the public portfolio's read-only data. No new Supabase key is required. Never use a service role key in the browser.
- Run `npm ci`, `npm run test:lab`, then `npm run dev:lab`.
- Open **http://127.0.0.1:5173**. Both the UI and API bind to loopback; this is deliberately not a public service.
- Stop with Ctrl+C. The SQLite database is in memory and resets when the server stops.

In the home page, select **Run a request**, submit fictional equipment, and approve the pending request. The inspector shows the actual API status and response, plus browser-observed round-trip latency. Use a second private browser context to see isolated inventory. Try out-of-stock or invalid quantity. The `Inspect this page` panel shows selected harmless observations rather than raw sensitive traces.

## Security design

- SQLite per-session seeded rows, random session cookie (HttpOnly, SameSite Strict), 30-minute expiry and a hard session limit; no contact details, keys, or real records.
- Origin checks on mutations, same-origin browser requests, loopback host allowlist, no CORS wildcard, bounded JSON, request timeouts, bounded rates, allowlisted items, integer constraints, parameterized statements.
- One pending request at a time; inventory and approval are updated transactionally; duplicate approval cannot subtract stock again.
- API responses are no-store JSON with conservative headers, errors omit stack traces. No production credentials or network calls in the backend.
- In standard production builds the lab UI explicitly says local review only. The Vite proxy is enabled only by the local lab command; no production endpoint is added.

## Before public release

Do not expose this private demo server. A public exhibit needs its own isolated deployment/data store, HTTPS/session hardening, origin controls appropriate to the deployed service, rate limits at the edge, budget limits, abuse monitoring, a privacy review and approval. Confirm actual contribution wording and link the user-approved original evidence. Retain existing academic descriptions and course routes. The final visual design uses confirmed user decisions and should include a truthful engineering/AI-assistance note, not invented authorship.

Tests: `npm run test:lab` exercises validation, transaction guards, cross-session isolation, reset, expiry and request limits. `npm run build` checks the production-safe frontend bundle.
