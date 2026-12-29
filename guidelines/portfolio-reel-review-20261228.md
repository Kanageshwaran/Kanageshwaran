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
