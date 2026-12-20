# Security and Quality Audit - Library Management System

Date: 2026-12-20
Scope: the application in this repository (`app/`, `templates/`, `static/`, `database/`, `tests/`) and the live deployment at https://zewail-library.vercel.app (Flask on Vercel, PostgreSQL on Supabase).

## Method

1. Full source review of every file in `app/`, `templates/`, `static/js/`, `static/css/`, `database/`, `tests/`.
2. Static checks: SQL construction, HTML injection points, secrets in the working tree and in the whole git history, dependency CVEs with `pip-audit`.
3. Dynamic tests against a running instance: an authorization matrix (23 endpoints x anonymous / member / librarian), input fuzzing with 21 hostile values per field (wrong JSON types, very long strings, SQL and HTML payloads, control characters, Arabic text), raw and malformed bodies, and odd query strings. Every 5xx counts as a finding.
4. Concurrency tests with real threads: the last-copy race (3 members, 1 copy), double approve, double return, double reserve and double renew.
5. A real browser (Chrome over DevTools) walking the user flow: login, hall, section, book, request, my books, librarian tabs, checking console errors, failed requests and the service worker cache before and after logout.
6. Stored XSS attempts through the real UI with payloads like `<img src=x onerror=...>` in a member name and a book title.
7. Deployment review: response headers and cookie flags of the live site.

The 42 automated tests also pass (`42 passed`).

## Summary

| ID | Severity | Finding |
|----|----------|---------|
| A-01 | Medium | Sample librarian account and password are public, and the live site uses them |
| A-02 | Medium | Numbers have no upper bound: 500 errors and a browser-freezing value |
| A-03 | Low | Authenticated pages are sent with `Cache-Control: public` |
| A-04 | Low | The PWA cache keeps private pages after logout |
| A-05 | Low | No rate limit or lockout on login |
| A-06 | Low | Session cookie has no `Secure` flag |
| A-07 | Low | Missing security headers (CSP, frame-ancestors, nosniff, referrer policy) |
| A-08 | Low | No CSRF tokens (mitigated by SameSite=Lax and JSON-only bodies) |
| A-09 | Low | Weak password policy, no maximum length |
| A-10 | Low | Account existence can be inferred |
| A-11 | Low | Accessibility gaps in the hall and the forms |
| A-12 | Info | Row Level Security not enabled on the Supabase `public` schema |
| A-13 | Info | Default local database credentials in code and docs |
| A-14 | Info | Session is a client-side signed cookie, no server-side revocation |
| A-15 | Info | Dates are serialized as HTTP-date strings, not ISO 8601 |
| A-16 | Info | Static files are served by the function, not the CDN |
| A-17 | Info | Database error details are written to the server log |
| A-18 | Info | No pagination on list endpoints |

No Critical or High severity issue was found in the application code.

## Findings

### A-01 - Medium - Public librarian credentials on the live site

The sample accounts are documented in `README.md` and on the login page: `librarian@example.com / librarian123`. The public deployment uses the same seed data, so any visitor can log in as the librarian and add, edit or delete books and categories, approve requests and record returns.

Impact: anyone on the internet has full librarian rights on the public demo (fake data only, but it can be defaced or emptied). Combined with A-02, it lets any visitor freeze other visitors' browsers.

Recommendation: change the librarian password on the deployed database (the local copy can keep the documented one), or run the public demo read-only, or reset the database before the discussion.

### A-02 - Medium - Numbers have no upper bound

`to_int()` in `app/services.py` checks only a minimum. Reproduced against the running app:

- `POST /api/books` with `total_copies: 99999999999` -> **500** (`integer out of range` in PostgreSQL).
- `GET /api/books?category_id=99999999999` -> **500**.
- `POST /api/books` with `total_copies: 2147483647` -> **201**, the book is created.

`renderDetail()` in `static/js/hall.js` draws one `<span class="dot">` per copy, so opening that book builds two billion elements and freezes the browser tab of any visitor. Because of A-01, any visitor can create such a book.

Recommendation: cap `total_copies` (for example 100) and other ids (for example `<= 2147483647`) in `to_int`, and turn `NumericValueOutOfRange` into a 400 instead of a 500.

### A-03 - Low - Authenticated pages are cacheable by shared caches

The live site answers `GET /my-books` (already contains the user's name) with `Cache-Control: public, max-age=0, must-revalidate`. Flask sets no cache headers, so the platform default applies. A shared proxy or a browser cache could keep the page.

Recommendation: `@app.after_request` -> for HTML responses set `Cache-Control: no-store` (or `private, no-cache`).

### A-04 - Low - The PWA cache keeps private pages after logout

The service worker (`static/sw.js`) stores every visited HTML page in Cache Storage. Verified in Chrome: after logout, `caches.match('/my-books')`, `/hall` and `/librarian` still return pages containing the previous user's name and data. On a shared computer the next person can read them with developer tools or offline mode.

Recommendation: delete the cache on logout (send a message to the service worker), and prefer not caching pages that contain personal data - only cache the shell (CSS/JS/icons) and the login page.

### A-05 - Low - No rate limit or lockout on login

`POST /api/login` can be tried unlimited times. With the known sample accounts (A-01) and 6-character minimum passwords this is the main way into an account.

Recommendation: limit attempts per IP/email (Flask-Limiter, or Vercel's firewall rules), and add a small delay after failures.

### A-06 - Low - Session cookie without Secure

Observed `Set-Cookie: session=...; HttpOnly; Path=/; SameSite=Lax` - no `Secure`. Over HTTPS the cookie could be sent once if the user ever loads the site over plain HTTP.

Recommendation: `SESSION_COOKIE_SECURE = True` when running on HTTPS (environment variable).

### A-07 - Low - Missing security headers

Live headers include HSTS (from Vercel) but not `Content-Security-Policy`, `X-Frame-Options` / `frame-ancestors`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`. The app can therefore be framed (clickjacking) and a future XSS would have no CSP to stop it.

Recommendation: add them with `after_request` (a CSP of `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'` is a reasonable start given the inline `onclick` handlers).

### A-08 - Low - No CSRF tokens

State-changing endpoints rely on `SameSite=Lax` and on JSON bodies (a cross-site HTML form cannot set `Content-Type: application/json`). Residual risk: `POST /api/logout` accepts a cross-site form post, and older browsers without SameSite support are exposed.

Recommendation: add a CSRF token (Flask-WTF) or keep SameSite and set it to `Strict` for the session cookie.

### A-09 - Low - Weak password policy

Registration accepts 6 characters and any length: a 200 KB password was accepted in testing (scrypt cost grows with the input). No complexity rule.

Recommendation: maximum length (for example 128), and a slightly stronger minimum (8-10).

### A-10 - Low - Account existence can be inferred

Login answers the same message for both cases, but the password hash is only checked when the user exists (measurable timing difference). Registration answers `409 This email is already registered`.

Recommendation: acceptable for this project; if wanted, always run a dummy hash check.

### A-11 - Low - Accessibility gaps

- Form labels in the templates are not associated with their inputs (`for` / `id` pairs missing).
- The floor-plan sections are SVG groups with `onclick` - mouse only, no keyboard focus or role.
- The hall is a visual floor plan with no textual alternative.

### A-12 - Info - No Row Level Security on Supabase

The `public` tables have no RLS. The app never exposes the Supabase anon key, so this is not exploitable today, but if a key ever leaks the data would be readable through the Supabase REST API. Enable RLS and policies if the project starts using the Supabase client.

### A-13 - Info - Default local database credentials

`app/db.py` and `tests/conftest.py` fall back to `postgres:postgres@localhost`. Fine for a local lab setup (documented), but production must always set `DATABASE_URL` (the live site does).

### A-14 - Info - Client-side session

The Flask session is a signed cookie: it cannot be revoked server-side, and a copied cookie stays valid until the browser closes it (no expiry set). Standard for Flask; note it if accounts ever become sensitive.

### A-15 - Info - Date format

`datetime.date` values are serialized by Flask as HTTP-date strings (`Sun, 20 Dec 2026 00:00:00 GMT`). The front end parses it, but ISO 8601 (`2026-12-20`) is the usual API format.

### A-16 - Info - Static files through the function

On Vercel every request, including `/static/*`, runs the Python function. Moving the assets to `public/` would let the CDN serve them (faster, cheaper).

### A-17 - Info - Database errors in the log

`app/__init__.py` logs the psycopg2 error text. It may contain host and user (never the password). Keep logs private.

### A-18 - Info - No pagination

`/api/books`, `/api/borrowings` and `/api/reservations` return everything. Fine at this size; add `LIMIT`/`OFFSET` if data grows.

## Verified correct

- **SQL injection: none found.** Every query in `app/data_access.py` uses parameters (`%s` / named); the search escapes `%`, `_` and `\` before `ILIKE`. Payloads such as `'; DROP TABLE books; --` and `' OR 1=1 --` returned 400 or normal empty results, and the tables were intact afterwards.
- **XSS: none found.** Jinja autoescape is on (no `|safe`, no `autoescape false`) and every dynamic string in the JavaScript goes through `esc()` or `textContent`. A member named `<img src=x onerror=...>` and a book titled the same rendered as inert text in the members table and in the hall; no `img` element was created and no handler ran.
- **Authorization: correct.** Tested 23 endpoints as anonymous, member and librarian: anonymous gets 401 on the API, members get 403 on librarian routes (and the reverse for member-only routes), and object-level checks work (`renew`/`cancel` of another member's record -> 404). No IDOR found.
- **Race conditions: none found.** With real concurrent threads:
  - Last copy, 3 members at once: exactly one 201, two 409 "Book not available" - the `SELECT ... FOR UPDATE` on the book row works.
  - Approve the same request from 4 threads: 1 x 200, 3 x 409.
  - Return the same loan from 4 threads: 1 x 200, 3 x 409.
  - Reserve the same book from 3 threads: 1 x 201, 2 x 409 (unique index).
  - Renew the same loan from 4 threads: 1 x 200, 3 x 409.
  - Lock order is consistent (borrowing row, then book row), so no deadlock path was found.
- **Password storage:** werkzeug scrypt hashes, never plaintext, never logged.
- **Secrets:** no credentials in the working tree or in the git history (`git grep` over all commits); `.gitignore` covers `.env` and virtual environments.
- **Error handling:** 4xx messages name the field; unexpected errors return a generic 500 message without a stack trace. Only the two unbounded-number 500s above were found (out of about 1,300 fuzzed requests).
- **Dependencies:** `pip-audit -r requirements.txt` -> no known vulnerabilities (Flask 3.1.3, psycopg2-binary 2.9.13).
- **Front end:** no console errors, page errors or failed requests on any page (login, hall, my books, all seven librarian tabs).
- **Tests:** 42/42 pass.

## Suggested order of work

1. A-01: change the deployed librarian password (or reset the demo data before the discussion).
2. A-02: cap the numbers in `to_int()` and map out-of-range database errors to 400.
3. A-03 / A-04: `Cache-Control: no-store` on pages, clear the PWA cache on logout.
4. A-06 / A-07: `Secure` cookie and the security headers.
5. A-05 / A-09: login rate limit and a password maximum.
