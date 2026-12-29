# Archived coursework security hardening (December 2026)

The following four active CodeQL findings concern standalone archived coursework sources. Those files are not executed by the production Vite/React portfolio; its course workbenches use bounded browser models. The fixes address the actual archived programs rather than suppressing CodeQL.

| Rule | Remediation |
| --- | --- |
| cpp/dangerous-cin | Activity 20 reads one printable ASCII character at a time into a bounded std::string, rejects oversized/missing input, and preserves digit summation and token behavior. |
| js/exposure-of-private-files | AJAX Pets uses explicit client file and fixed image routes. No exercise-directory-wide static serving or request-derived filesystem paths. |
| js/missing-rate-limiting | Official express-rate-limit middleware precedes all routes. The standalone local server binds to loopback and uses one bounded local rate bucket; forwarded addresses cannot bypass it. |
| js/reflected-xss | Greeting validates nonempty bounded string queries, returns escaped JSON and sends a no-sniff response header. Browser model displays decoded JSON as text. |

Original archived bytes are preserved in Git history. Changed source records and downloads are marked security-hardened, and initial inventory sizes and hashes retain their historical meaning. The new AJAX Pets lockfile and dependency are archive-only; portfolio package dependencies are unchanged. Historical verification records are labeled as such.

The targeted regression tests exercise only repaired programs: native C++ compilation and input cases, and real local Express loopback fixtures with synthetic requests, asset allow-list/traversal rejection, rate-limit rejection/recovery, greeting validation and JSON escaping. No production database or actual user records are involved. CodeQL remains enabled; scanner resolution must be verified from a completed scan rather than assumed from these tests.
