# Portfolio reference review (28 December 2026)

Scope: this personal academic showcase and isolated fictional lab, not a commercial service or the original church application. This review is not a legal compliance certificate or a complete penetration test. The reference reels are inspiration, not authoritative requirements.

## Privacy, responsible use and accessibility (reference 1)

| Reference topic | Portfolio disposition |
|---|---|
| Privacy notice, terms of use | Existing notice expanded with plain-language permitted use, functional storage, correction and permission contact. |
| Cookies and consent | Theme preference and requested fictional-session cookie documented. No analytics/advertising tracker observed in active application code. No unnecessary banner added. Reassess before introducing optional trackers or commercial functionality. |
| Refund policy, business disclosures | Not applicable: no checkout, sale, subscription or payment. |
| Contact-form consent and data minimization | No submitted contact form; email is external. Contact email is fetched only on the contact screen. Anonymous read client requests explicit columns and never processes visitor auth sessions. |
| Tracking and third-party content | Provider logging and external links disclosed. No new embeds or trackers. |
| Accessibility, alt text, focus, contrast and keyboard input | Existing alternative text, skip link, form labels and reduced-motion support; interface review covers shared pages and exhibits. No claim of whole-site WCAG certification. |
| Reviews, claims, and images | No invented testimonials or metrics introduced. Existing academic/demo distinctions preserved. Rights to every historic course asset and identifiable photograph cannot be established from source alone; request review/permission before claiming clearance. |
| Local laws and other legal risks | Personal noncommercial scope assumed. California commercial privacy requirements and other obligations must be revisited if facts change. |

Primary guidance: California Attorney General privacy-policy overview (https://oag.ca.gov/privacy/facts/online-privacy/privacy-policy), W3C WCAG 2.2 (https://www.w3.org/TR/WCAG22/), U.S. Copyright Office fair-use guidance (https://www.copyright.gov/fair-use/more-info.html).

## Application security (reference 2)

| Risk category | Current control / disposition |
|---|---|
| SQL injection | Fixed parameterized queries and allowlisted typed operations; SQL migration and real PostgreSQL fixture tested. |
| XSS | React text rendering, safe HTTPS URLs, CSP; prior archival source CodeQL findings not equivalent to deployed server endpoints. |
| CSRF / CORS | Exact HTTPS same-origin checks, no permissive CORS, Secure HttpOnly SameSite=Strict cookie; negative tests. |
| SSRF / remote execution | No public arbitrary URL fetch, shell execution or server-side script input in the isolated API. |
| Prompt injection / agent authority | No public LLM, agent or tool invocation. No third-party audit skill installed or executed. |
| Session hijacking / auth bypass | Random cookie token, hashed token persistence, expiry and per-session records; anonymous catalog auth persistence disabled. |
| API secrets / exposed credentials | Neon connection and IP hash secret remain server-side; VITE variables are public catalog values only. No credentials included in change. |
| Unauthenticated endpoints / privilege | Public demo intentionally starts anonymous fictional session; mutations require valid session; limited DB role executes one function, no table access. |
| Mass assignment / input validation | Exact body keys, bounded body, integer and enum allowlists; malicious extra or malformed fields rejected before persistence. |
| Webhooks / file upload | No public webhooks or upload endpoints in this app. |
| Public storage | Intended portfolio media public; private tables/read denials and prior image metadata remediation retained. Review ownership and content before adding new files. |
| Residual risks | Provider quotas and configuration, upstream dependency changes, historical files/deployments, legacy course source findings and content permissions remain distinct from current API tests. No guarantee of absolute security. |

The branch adds public response-boundary allowlisting and generic handling of unexpected database error content, strict input tests, and anonymous catalog data minimization. The current production database and policies were not changed. The public contact table read was denied on a read-only API check; 18 subjects and 73 courses remained visible.

Reference model: https://github.com/cloudflare/security-audit-skill (reviewed as documentation only; scoped existing tests used instead of installing or executing a new third-party tool). OWASP REST guidance: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html.

## Interface review (references 3, 4 and 5)

- Theme: accessible quick toggle and Settings switch, persistence verified after refresh. Existing light/dark scheme retained. Layout-effect update and native color scheme preserve theme consistency.
- Loading: existing actual data skeletons retained; mobile loading and completion observed, no fabricated delay.
- Live feedback: quantity validation and server stock hint, pending-state buttons, request state, real HTTP result, and filter counts. Confirm/cancel detects an intentional reset without inaccessible press-and-hold. No file selection or sharing features exist; no selection stacking added.
- Visual hierarchy: selected work is the main action, existing request lab and inspector remain; balanced 12-column desktop grid. Responsive buttons wrap as needed instead of creating horizontal overflow. Course and photography art direction unchanged.
- Consistency: larger small captions, readable weights and slashed-zero/tabular numeric styles where supported; existing single blue accent and neutral surfaces, no competing decorative gradients. Keyboard focus kept; mobile nav label and 320px surname wrap corrected. Existing smooth scroll and progress retained; small staggered hero controls use CSS and respect reduced motion.
- Social preview: 1200x630 original schematic PNG and Open Graph/Twitter metadata. No new external services, animations or tracking dependencies. Social crawler preview must be checked after approved deployment.
- Not applicable: promotional urgency, checkout counters, quote typography without block quotes, multi-file stacking, heavy third-party WebGL library or unrelated animated decoration, purchase/refund controls. No unnecessary new features, third-party libraries, or database migrations.

## Local verification

- 18 subject routes, 70 linked course pages, 293 assignment exhibit routes and 14 main/project/activity pages: 395 successful local desktop route smoke checks. No unavailable-page errors or document-level horizontal overflow observed. This is rendering/navigation coverage, not exhaustive functional verification of every educational simulation.
- An initial full course sweep caught that custom exhibits depend on the visibility field and some assignment link fields; query projections were corrected on the trust branch before repeating the sweep. All 70 courses passed the repeat.
- Narrow mobile 320px and 390px tests on shared pages, mobile navigation open/close and Escape, theme toggle and refresh, search/clear and topic filter reset, quantity validation, isolated local request/approval (4 to 3 stock), reset cancel and confirm (4 restored), unavailable stock 409 and trace.
- Data/API checks: 18 subjects, 73 catalog courses; a read-only contact table query denied; no Supabase or Neon configuration/migration changed. Public hosted database response contract is covered by local PostgreSQL fixture and remains to be verified in the protected preview.


## Owner-reviewed visual revision (28 December)

The owner requested a visibly stronger 3D hero and visual continuity across every page. The same interface branch now includes:

- Native WebGL four-layer architectural model with separate board geometry for interface, API, data and response. Layer buttons select actual geometry and explanatory state. Pointer tilt and scroll-linked orientation are confined to the illustration. Sample-path playback is clearly illustrative; the real request lab retains its existing isolated PostgreSQL workflow.
- System reduced-motion is honored by default. A labeled, explicit motion toggle enables or disables the illustration's optional motion without changing OS preferences. For unavailable WebGL, the accessible static SVG diagram remains functional with the same controls and detail text. Geometry is rendered only as needed and suspended when out of view or the tab is hidden.
- Unified dark editorial covers and chapter rail across shared pages, subject listings, course and assignment routes. Existing subject-specific simulations and photographic layouts remain intact inside that shared shell. Real skeleton states use the matching cover treatment. Updated social preview uses the same palette.
- Regression after the visual changes: all 395 routes rechecked (18 subjects, 70 courses, 293 assignments, 14 shared/project/activity). No route-render failure or desktop document overflow observed. The common course overview action was tested. WebGL rendered on the connected PC; four-stage replay, motion preference override, layer selection and 320/390px responsiveness observed. Automated geometry and unavailable-WebGL fallback tests added to CI. The final production build, 11 automated tests, npm audit, source and built metadata scans passed. Existing large course-chunk build warning remains.
- This is a branch preview only, not a production release or a certification of complete legal/security/accessibility compliance.
