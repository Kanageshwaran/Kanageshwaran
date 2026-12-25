# Public inventory exhibit release gate

This is a fictional, isolated equipment borrowing demonstration, not the Spring of Life Church app or the academic portfolio database. No production credentials are needed. Never migrate these tables into an existing database.

## Provisioning (not yet performed)
1. Create a NEW Neon project on the $0 Free plan. Do not connect an existing project or enable any paid plan. Confirm the actual plan and quota; reaching limits can make the exhibit unavailable.
2. Inside the new project create a database named exactly `portfolio_lab`. Use its owner only for migration. Create a separate login `portfolio_lab_runtime` using SQL, not a privileged Neon console-generated role; set a strong password privately. Confirm it has no elevated role memberships, ownership or database administration privileges. Restrict direct connectivity to the demo database where practicable. The checked-in migration refuses any database named differently.
3. Apply `sandbox/public-lab.sql` as owner ONLY to the new database. It exposes exactly one fixed, typed operation function to the runtime role, not the underlying tables. Check table access is denied and the function succeeds before enabling the API.
4. Set the following **Preview only**, not production. Use the pooler connection URL with the limited role (database name portfolio_lab, SSL required). Never use VITE_ for a credential or log it:
   - PORTFOLIO_LAB_DATABASE_URL (private)
   - PORTFOLIO_LAB_IP_SECRET (private random 32+ bytes)
   - PORTFOLIO_LAB_ENABLED=1 (server opt-in)
   - VITE_PORTFOLIO_PUBLIC_LAB=1 (public build feature flag)
5. Deploy the isolated review branch using the existing Vercel project preview environment only, keeping deployment protection on. Use the deployment's unique Vercel URL for same-origin checks. No publishing from main until owner review.
6. Verify actual function routing, POST response and stock transaction (4 -> 3 -> reset 4), separate sessions, malicious origin rejection, cookie flags, malformed input, duplicates, expired session, rate bounds, and no leak of runtime secrets in the browser bundle. Check portfolio/CSP headers and regressions. Inspect provider usage and available Vercel prevention controls. Production launch requires separate approval.
7. If paused or unavailable, return a clear 503, retain portfolio content and original showcase evidence. Disable the server flag and rebuild/remove frontend feature flag to switch off the demo. Do not deploy production environment variables until authorized.

## Security boundaries
- Secure HttpOnly SameSite=Strict cookie; no browser-accessible token. Only the SHA-256 digest is persisted. Hashed IP rate keys use a separate secret and rotate daily; no raw IP or personal data stored by application.
- Fictional seed data; fixed 30-minute expiry, max 80 concurrent sessions; 20 calls/minute per session and hashed address; 120 valid operations/minute and 3,000/day globally. Cleanup runs with requests. Invalid inputs rejected before persistence. These DB quotas do not prevent every infrastructure invocation or all denial-of-service risk.
- Per-session rows, strict input allowlist, parameterized SQL and database transaction locking prevent duplicate stock deduction. The database connection is server-only, limited to one function. No public table permission or connection to church or academic data.
- Local SQLite preview remains available through npm run dev:lab. Public mode requires actual configured provider; test suite runs PostgreSQL via PGlite and is not a substitute for hosted verification.
